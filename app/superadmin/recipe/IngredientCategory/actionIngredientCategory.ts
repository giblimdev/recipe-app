/*
path :           app/superadmin/recipe/IngredientCategory/actionIngredientCategory.ts
tag :            ["action", "ingredient-category", "superadmin", "crud", "bulk", "server-action"]
projectId:       <UltimateBaseApp>
type :           action
generic :        false

role :           Server Actions d'administration du référentiel IngredientCategory.
                 Fournit : list (lecture), upsertBulk (création + mise à jour
                 atomique via $transaction), delete (suppression avec gestion
                 d'erreur P2003 si la catégorie est utilisée par des
                 ingrédients). Aucune vérification de rôle dans ces actions :
                 l'accès est protégé par le layout superadmin.

flow:            page → listIngredientCategoriesAction (lecture)
                 form single/JSON → upsertIngredientCategoriesAction(input)
                   → zod safeParse → $transaction →
                     pour chaque item :
                       - id fourni → update (erreur si id introuvable)
                       - id absent → upsert par name (@unique)
                   → revalidatePath → rapport { created, updated }
                 table → deleteIngredientCategoryAction(id) → revalidate.

ecosystem:       IngredientCategory = [
                   "@/lib/db.ts",
                   "@/lib/validations/ingredient.ts",
                   "@/app/superadmin/recipe/IngredientCategory/page.tsx",
                   "@/app/superadmin/recipe/IngredientCategory/IngredientCategoryForm.tsx",
                 ]
relatedFiles:    ["@/lib/db.ts",
                  "@/lib/validations/ingredient.ts"]
imports:         ["next/cache",
                  "@/lib/db",
                  "@/lib/generated/prisma/client",
                  "@/lib/validations/ingredient"]
exports:         ["IngredientCategoryRow",
                  "UpsertReport",
                  "ActionResult",
                  "listIngredientCategoriesAction",
                  "upsertIngredientCategoriesAction",
                  "deleteIngredientCategoryAction"]
useBy:           ["@/app/superadmin/recipe/IngredientCategory/page.tsx",
                  "@/app/superadmin/recipe/IngredientCategory/IngredientCategoryForm.tsx",
                  "@/app/superadmin/recipe/IngredientCategory/components/DeleteButton.tsx"]

userStories:     ["*en tant que superadmin je veux gérer les catégories d'ingrédients en bulk via JSON",
                  "*en tant que superadmin je veux créer ou mettre à jour une catégorie via un formulaire"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { bulkIngredientCategoriesSchema } from "@/lib/validations/ingredient";

const BASE_PATH = "/superadmin/recipe/IngredientCategory";

export type IngredientCategoryRow = {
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

export async function listIngredientCategoriesAction(): Promise<
  IngredientCategoryRow[]
> {
  return prisma.ingredientCategory.findMany({
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, description: true, displayOrder: true },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Upsert bulk (création + mise à jour atomiques)
// ─────────────────────────────────────────────────────────────────────────────

export async function upsertIngredientCategoriesAction(
  raw: unknown,
): Promise<ActionResult<UpsertReport>> {
  const parsed = bulkIngredientCategoriesSchema.safeParse(raw);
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
          const existing = await tx.ingredientCategory.findUnique({
            where: { id: item.id },
            select: { id: true },
          });
          if (!existing) {
            throw new Error(`ID "${item.id}" introuvable en base`);
          }
          await tx.ingredientCategory.update({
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

          const existingByName = await tx.ingredientCategory.findUnique({
            where: { name: item.name },
            select: { id: true },
          });
          if (existingByName) {
            await tx.ingredientCategory.update({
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
            await tx.ingredientCategory.create({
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

export async function deleteIngredientCategoryAction(
  id: string,
): Promise<ActionResult> {
  try {
    await prisma.ingredientCategory.delete({ where: { id } });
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
          "Cette catégorie est utilisée par des ingrédients et ne peut pas être supprimée.",
      };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erreur inconnue",
    };
  }
}