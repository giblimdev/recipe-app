/*
path :           app/superadmin/recipe/Allergen/actionAllergen.ts
tag :            ["action", "allergen", "superadmin", "crud", "bulk", "server-action"]
projectId:       <UltimateBaseApp>
type :           action
generic :        false

role :           Server Actions d'administration du référentiel Allergen.
                 Fournit : list (lecture), upsertBulk (création + mise à jour
                 atomique via $transaction), delete (suppression avec gestion
                 d'erreur P2003 si l'allergène est utilisé par des
                 ingrédients). Aucune vérification de rôle dans ces actions :
                 l'accès est protégé par le layout superadmin.

flow:            page → listAllergensAction (lecture)
                 form single/JSON → upsertAllergensAction(input)
                   → zod safeParse → $transaction →
                     pour chaque item :
                       - id fourni → update (erreur si id introuvable)
                       - id absent → upsert par name (@unique)
                   → revalidatePath → rapport { created, updated }
                 table → deleteAllergenAction(id) → revalidate.

ecosystem:       Allergen = [
                   "@/lib/db.ts",
                   "@/lib/validations/ingredient.ts",
                   "@/app/superadmin/recipe/Allergen/page.tsx",
                   "@/app/superadmin/recipe/Allergen/AllergenForm.tsx",
                 ]
relatedFiles:    ["@/lib/db.ts",
                  "@/lib/validations/ingredient.ts"]
imports:         ["next/cache",
                  "@/lib/db",
                  "@/lib/generated/prisma/client",
                  "@/lib/validations/ingredient"]
exports:         ["AllergenRow",
                  "UpsertReport",
                  "ActionResult",
                  "listAllergensAction",
                  "upsertAllergensAction",
                  "deleteAllergenAction"]
useBy:           ["@/app/superadmin/recipe/Allergen/page.tsx",
                  "@/app/superadmin/recipe/Allergen/AllergenForm.tsx",
                  "@/app/superadmin/recipe/Allergen/components/DeleteButton.tsx"]

userStories:     ["*en tant que superadmin je veux gérer les allergènes en bulk via JSON",
                  "*en tant que superadmin je veux créer ou mettre à jour un allergène via un formulaire"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { bulkAllergensSchema } from "@/lib/validations/ingredient";

const BASE_PATH = "/superadmin/recipe/Allergen";

export type AllergenRow = {
  id: string;
  name: string;
  description: string | null;
  displayOrder: number;
};

export type UpsertReport = {
  created: number;
  updated: number;
};

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

function zodIssuesToMessage(
  issues: ReadonlyArray<{ path: ReadonlyArray<PropertyKey>; message: string }>,
): string {
  const first = issues[0];
  if (!first) return "JSON invalide";
  const path = first.path.map(String).join(".");
  return path ? `[${path}] ${first.message}` : first.message;
}

// ─────────────────────────────────────────────────────────────────────────────
// Lecture
// ─────────────────────────────────────────────────────────────────────────────

export async function listAllergensAction(): Promise<AllergenRow[]> {
  return prisma.allergen.findMany({
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, description: true, displayOrder: true },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Upsert bulk (création + mise à jour atomiques)
// ─────────────────────────────────────────────────────────────────────────────

export async function upsertAllergensAction(
  raw: unknown,
): Promise<ActionResult<UpsertReport>> {
  const parsed = bulkAllergensSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: zodIssuesToMessage(parsed.error.issues) };
  }

  try {
    const report = await prisma.$transaction(async (tx) => {
      let created = 0;
      let updated = 0;
      const seenNames = new Set<string>();

      for (const item of parsed.data) {
        if (item.id) {
          // ── id fourni : la ligne doit exister en base
          const existing = await tx.allergen.findUnique({
            where: { id: item.id },
            select: { id: true },
          });
          if (!existing) {
            throw new Error(`ID "${item.id}" introuvable en base`);
          }
          await tx.allergen.update({
            where: { id: item.id },
            data: {
              name: item.name,
              description: item.description ?? null,
              ...(item.displayOrder !== undefined && {
                displayOrder: item.displayOrder,
              }),
            },
          });
          updated++;
        } else {
          // ── pas d'id : upsert par name (@unique)
          if (seenNames.has(item.name)) {
            throw new Error(
              `Le nom "${item.name}" apparaît plusieurs fois dans le JSON`,
            );
          }
          seenNames.add(item.name);

          const existingByName = await tx.allergen.findUnique({
            where: { name: item.name },
            select: { id: true },
          });
          if (existingByName) {
            await tx.allergen.update({
              where: { id: existingByName.id },
              data: {
                description: item.description ?? null,
                ...(item.displayOrder !== undefined && {
                  displayOrder: item.displayOrder,
                }),
              },
            });
            updated++;
          } else {
            await tx.allergen.create({
              data: {
                name: item.name,
                description: item.description ?? null,
                displayOrder: item.displayOrder ?? 0,
              },
            });
            created++;
          }
        }
      }

      return { created, updated };
    });

    revalidatePath(BASE_PATH);
    return { success: true, data: report };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erreur inconnue",
    };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Suppression
// ─────────────────────────────────────────────────────────────────────────────

export async function deleteAllergenAction(id: string): Promise<ActionResult> {
  try {
    await prisma.allergen.delete({ where: { id } });
    revalidatePath(BASE_PATH);
    return { success: true, data: undefined };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      return {
        success: false,
        error:
          "Cet allergène est utilisé par des ingrédients et ne peut pas être supprimé.",
      };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erreur inconnue",
    };
  }
}