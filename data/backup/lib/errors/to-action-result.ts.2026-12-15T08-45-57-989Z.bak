/*
path :           lib/errors/to-action-result.ts
tag :            ["core", "errors", "server-actions", "action-result", "zod"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        true

role :           Wrapper asynchrone qui exécute une fonction (service/action)
                 et la convertit en ActionResult<T>.
                 - ActionError → { success:false, error:{code,message,fieldErrors} }
                 - ZodError → { success:false, error:{code:"INVALID_DATA", fieldErrors} }
                   construit depuis err.issues (API canonique, compatible Zod v3 et v4,
                   contrairement à err.flatten() dont le typage diffère entre versions).
                 - Erreur inconnue → { success:false, error:{code:"UNKNOWN"} }
                 Les détails techniques sont loggés en dev uniquement, jamais exposés.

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
                  "*en tant que développeur je veux que les erreurs Zod deviennent des fieldErrors exploitables"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { ZodError } from "zod";
import type { ActionResult } from "@/lib/types/action-result";
import { ActionError } from "@/lib/errors/action-error";

export async function toActionResult<T>(
  fn: () => Promise<T>,
): Promise<ActionResult<T>> {
  try {
    const data = await fn();
    return { success: true, data };
  } catch (err) {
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

    if (err instanceof ZodError) {
      // err.issues est l'API canonique, identique en Zod v3 et v4.
      // On construit fieldErrors à partir des issues (path → clé, message → valeur).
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