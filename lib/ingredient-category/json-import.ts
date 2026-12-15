/*
path :           lib/ingredient-category/json-import.ts
tag :            ["ingredient-category", "json", "import", "bulk", "server-only"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Import JSON en masse des catégories d'ingrédients
                 (référentiel GLOBAL, pas workspace-scoped).
                 - upsertIngredientCategoriesFromJson : transactionnel,
                   upsert par id puis par name, retourne
                   { created, updated, unchanged }.
                 ⚠️ Les schémas Zod (ingredientCategoryJsonRowSchema /
                 ingredientCategoryJsonArraySchema) sont dans
                 json-schema.ts (pur, client-safe) — pas ici — pour éviter
                 que les composants "use client" tirent @/lib/db (Prisma)
                 dans le bundle client (panic Turbopack sur /ingredients).

flow :           appelé par importIngredientsBatch (service).

ecosystem :      IngredientCategory = [
                   "@/lib/ingredient-category/json-schema.ts",
                   "@/lib/ingredient-category/json-import.ts",
                   "@/lib/ingredient-category/service.ts",
                   "@/lib/ingredient-category/schemas.ts",
                   "@/lib/ingredient-category/types.ts",
                 ]
relatedFiles :   ["@/lib/ingredient-category/json-schema.ts", "@/lib/ingredient/schemas.ts", "@/lib/ingredient/service.ts"]
imports :        ["@/lib/ingredient-category/json-schema"]
exports :        ["upsertIngredientCategoriesFromJson"]
useBy :          ["@/lib/ingredient/service.ts"]

userStories :    ["*en tant qu'utilisateur je veux importer plusieurs catégories d'ingrédients en masse",
                  "*en tant qu'IA je veux générer des catégories dans un batch JSON"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { IngredientCategoryImportRow } from "@/lib/ingredient-category/json-schema";

async function getPrisma() {
  const { prisma } = await import("@/lib/db");
  return prisma;
}

/**
 * Upsert transactionnel. Match par id (si fourni) puis par name.
 * Champs identiques → skip (unchanged). Retourne { created, updated, unchanged }.
 * Catégories globales (pas de workspaceId).
 */
export async function upsertIngredientCategoriesFromJson(
  rows: IngredientCategoryImportRow[],
): Promise<{ created: number; updated: number; unchanged: number }> {
  const prisma = await getPrisma();

  const existing = await prisma.ingredientCategory.findMany();
  const byId = new Map(existing.map((c) => [c.id, c]));
  const byName = new Map(existing.map((c) => [c.name, c]));

  const maxOrder = await prisma.ingredientCategory.aggregate({
    _max: { displayOrder: true },
  });
  let nextOrder = (maxOrder._max.displayOrder ?? -1) + 1;

  let created = 0;
  let updated = 0;
  let unchanged = 0;

  await prisma.$transaction(async (tx) => {
    for (const row of rows) {
      const description = row.description?.trim() || null;

      const existingRow =
        (row.id ? byId.get(row.id) : undefined) ?? byName.get(row.name);

      if (existingRow) {
        const sameName = existingRow.name === row.name;
        const sameDesc = (existingRow.description ?? null) === description;
        if (sameName && sameDesc) {
          unchanged++;
          continue;
        }
        await tx.ingredientCategory.update({
          where: { id: existingRow.id },
          data: { name: row.name, description },
        });
        updated++;
      } else {
        await tx.ingredientCategory.create({
          data: {
            name: row.name,
            description,
            displayOrder: nextOrder++,
          },
        });
        created++;
      }
    }
  });

  return { created, updated, unchanged };
}