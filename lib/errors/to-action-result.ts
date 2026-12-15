/*
path :           lib/errors/to-action-result.ts
tag :            ["core", "errors", "server-actions", "action-result", "zod", "prisma"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        true

role :           Wrapper asynchrone qui exécute une fonction (service/action)
                 et la convertit en ActionResult<T>.
                 - ActionError → { success:false, error:{code,message,fieldErrors} }
                 - ZodError → { success:false, error:{code:"INVALID_DATA", fieldErrors} }
                   construit depuis err.issues (API canonique, compatible Zod v3 et v4).
                 - PrismaClientKnownRequestError (détectée par code P####) →
                   code MAPPÉ vers l'union ActionErrorCode existante
                   (P2025→NOT_FOUND, P2000/P2002/P2003/P2011/P2014→INVALID_DATA,
                   autres→UNKNOWN) + message lisible + P-code ajouté au message
                   pour debug (« Référence invalide […] [P2003] »).
                 - Erreur inconnue → { success:false, error:{code:"UNKNOWN"} }.
                 Les détails techniques sont loggés en dev uniquement, jamais exposés.

                 ⚠️ Pourquoi mapper au lieu de renvoyer `DB_${code}` : ActionErrorCode
                 est un union FERMÉ (UNKNOWN | INVALID_DATA | UNAUTHORIZED |
                 NOT_FOUND | CROSS_WORKSPACE). Un template literal `DB_${string}`
                 n'y est pas assignable sans cast ni extension de l'union.

flow :           toActionResult(() => service(...)) → ActionResult<T>.

ecosystem :      Socle = [
                   "@/lib/errors/action-error.ts",
                   "@/lib/errors/to-action-result.ts",
                   "@/lib/types/action-result.ts",
                   "@/lib/validations/common.ts",
                   "@/utils/slugify/index.ts",
                   "@/utils/units/index.ts",
                 ]
relatedFiles :   ["@/lib/types/action-result.ts", "@/lib/errors/action-error.ts"]
imports :        ["zod", "@/lib/types/action-result", "@/lib/errors/action-error"]
exports :        ["toActionResult"]
useBy :          ["@/actions/<feature>/actions.ts (par feature)"]

userStories :    ["*en tant que développeur je veux convertir automatiquement les erreurs serveur en ActionResult",
                  "*en tant que développeur je veux que les erreurs Zod deviennent des fieldErrors exploitables",
                  "*en tant que développeur je veux que les erreurs Prisma (P2003, P2002...) donnent un message LISIBLE avec le code Prisma"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { ZodError } from "zod";
import type { ActionResult } from "@/lib/types/action-result";
import { ActionError } from "@/lib/errors/action-error";

/* ------------------------------------------------------------------ */
/* Détection + traduction des erreurs Prisma par code                 */
/* ------------------------------------------------------------------ */

type PrismaLikeError = {
  code: string;
  meta?: Record<string, unknown>;
  message: string;
};

/**
 * Détecte une erreur Prisma connue par ses propriétés (code "P####")
 * SANS importer @prisma/client/runtime → n'introduit pas de dépendance
 * serveur-only dans un éventuel contexte client.
 */
function isPrismaKnownError(err: unknown): err is PrismaLikeError {
  if (typeof err !== "object" || err === null) return false;
  if (!("code" in err)) return false;
  const code = (err as { code: unknown }).code;
  return typeof code === "string" && /^P\d{4}$/.test(code);
}

/** Traduit un code d'erreur Prisma en message lisible pour l'utilisateur. */
function prismaErrorMessage(
  code: string,
  meta?: Record<string, unknown>,
): string {
  switch (code) {
    case "P2000": // Value too long for column
      return "Une valeur est trop longue pour le champ.";
    case "P2002": // Unique constraint failed
      return "Un enregistrement avec ces valeurs existe déjà.";
    case "P2003": {
      // Foreign key constraint failed
      const field =
        (meta?.field_name as string | undefined) ??
        (meta?.constraint as string | undefined);
      return field
        ? `Référence invalide (contrainte ${field}). Un élément lié n'existe pas.`
        : "Référence invalide : un élément lié n'existe pas.";
    }
    case "P2011": // Null constraint violation
      return "Un champ obligatoire est manquant.";
    case "P2014": // Relation violation
      return "Violation de relation entre enregistrements.";
    case "P2025": // Record not found
      return "Élément introuvable (peut-être supprimé).";
    case "P2028": // Transaction timeout
      return "La transaction a expiré (opération trop longue). Réessayez.";
    default:
      return `Erreur base de données (${code}).`;
  }
}

/**
 * Mappe un code Prisma vers l'union ActionErrorCode existante
 * (UNKNOWN | INVALID_DATA | UNAUTHORIZED | NOT_FOUND | CROSS_WORKSPACE).
 * Évite d'avoir à étendre ActionErrorCode avec un template literal.
 * Le code P#### reste visible dans le message via `[P2003]`.
 */
function prismaErrorToActionCode(
  code: string,
): "NOT_FOUND" | "INVALID_DATA" | "UNKNOWN" {
  switch (code) {
    case "P2025":
      return "NOT_FOUND";
    case "P2000":
    case "P2002":
    case "P2003":
    case "P2011":
    case "P2014":
      return "INVALID_DATA";
    default:
      return "UNKNOWN";
  }
}

/* ------------------------------------------------------------------ */
/* toActionResult                                                      */
/* ------------------------------------------------------------------ */

export async function toActionResult<T>(
  fn: () => Promise<T>,
): Promise<ActionResult<T>> {
  try {
    const data = await fn();
    return { success: true, data };
  } catch (err) {
    // 1. ActionError → code + message + fieldErrors explicites
    if (err instanceof ActionError) {
      return {
        success: false,
        error: {
          code: err.code,
          message: err.message,
          ...(err.fieldErrors ? { fieldErrors: err.fieldErrors } : {}),
        },
      };
    }

    // 2. ZodError → fieldErrors construits depuis les issues
    if (err instanceof ZodError) {
      const fieldErrors: Record<string, string[]> = {};
      for (const issue of err.issues) {
        const key =
          issue.path.length > 0
            ? issue.path.map((p) => String(p)).join(".")
            : "_root";
        const bucket = fieldErrors[key] ?? [];
        bucket.push(issue.message);
        fieldErrors[key] = bucket;
      }

      return {
        success: false,
        error: {
          code: "INVALID_DATA",
          message: "Données invalides",
          ...(Object.keys(fieldErrors).length > 0 ? { fieldErrors } : {}),
        },
      };
    }

    // 3. Erreur Prisma connue (P####) → code mappé + message lisible
    //    + P-code ajouté au message pour debug (« … [P2003] »)
    if (isPrismaKnownError(err)) {
      if (process.env.NODE_ENV !== "production") {
        // eslint-disable-next-line no-console
        console.error(
          "[toActionResult] Prisma error",
          err.code,
          err.meta ?? {},
          err.message,
        );
      }
      return {
        success: false,
        error: {
          code: prismaErrorToActionCode(err.code),
          message: `${prismaErrorMessage(err.code, err.meta)} [${err.code}]`,
        },
      };
    }

    // 4. Erreur inconnue → log dev-only + message générique
    if (process.env.NODE_ENV !== "production") {
      // eslint-disable-next-line no-console
      console.error("[toActionResult] unexpected error", err);
    }

    return {
      success: false,
      error: {
        code: "UNKNOWN",
        message: "Une erreur inattendue est survenue",
      },
    };
  }
}