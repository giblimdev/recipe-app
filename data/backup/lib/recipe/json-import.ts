/*
path :           lib/recipe/json-import.ts
tag :            ["recipe", "json", "import", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Import de recettes depuis JSON.
                 Workflow :
                   1. Parse Zod (recipeJsonArraySchema)
                   2. Vérifie workspace scoping des ingredientId référencés
                   3. Upsert par id (si fourni) sinon par slug
                   4. Retourne { created, updated, skipped, errors }

                 ⚠️ Erreurs cross-workspace : "Ingrédient X introuvable dans
                 ce workspace" (spec Phase 6). Bloque la recette concernée,
                 mais les autres recettes sont importées.

userStories :    ["*en tant qu'utilisateur je veux importer des recettes en masse via JSON"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { Unit, Difficulty, RecipeStatus } from "@/lib/generated/prisma/client";
import type {
  ImportRecipeResult,
  RecipeJsonRow,
} from "@/lib/recipe/types";
import { recipeJsonArraySchema } from "@/lib/recipe/json-schema";
import { ActionError } from "@/lib/errors/action-error";

async function getPrisma() {
  const { prisma } = await import("@/lib/db");
  return prisma;
}

export async function importRecipesFromJson(
  workspaceId: string,
  rawJson: unknown,
): Promise<ImportRecipeResult> {
  const parsed = recipeJsonArraySchema.safeParse(rawJson);
  if (!parsed.success) {
    throw ActionError.invalidData(
      "JSON invalide.",
      parsed.error.flatten().fieldErrors,
    );
  }

  const prisma = await getPrisma();
  const rows = parsed.data;

  const result: ImportRecipeResult = {
    created: 0,
    updated: 0,
    skipped: 0,
    errors: [],
  };

  // Pré-charge les ingrédients du workspace pour valider les refs.
  const workspaceIngredients = await prisma.ingredient.findMany({
    where: { workspaceId },
    select: { id: true, name: true },
  });
  const validIngredientIds = new Set(workspaceIngredients.map((i) => i.id));
  const ingredientNameById = new Map(
    workspaceIngredients.map((i) => [i.id, i.name]),
  );

  for (let index = 0; index < rows.length; index++) {
    const row = rows[index];

    try {
      // Validation workspace scoping des ingrédient refs
      for (const line of row.ingredients) {
        if (line.ingredientId && !validIngredientIds.has(line.ingredientId)) {
          const refName =
            ingredientNameById.get(line.ingredientId) ?? line.ingredientId;
          throw new Error(
            `Ingrédient « ${refName} » introuvable dans ce workspace.`,
          );
        }
      }

      // Match par id puis par slug (dans le workspace)
      let existing = null;
      if (row.id) {
        existing = await prisma.recipe.findFirst({
          where: { recipeid: row.id, workspaceId },
          select: { recipeid: true },
        });
      }
      if (!existing) {
        existing = await prisma.recipe.findUnique({
          where: { workspaceId_slug: { workspaceId, slug: row.slug } },
          select: { recipeid: true },
        });
      }

      const commonData = {
        title: row.title,
        slug: row.slug,
        description: row.description?.trim() || null,
        category: row.category?.trim() || null,
        cuisine: row.cuisine?.trim() || null,
        difficulty: (row.difficulty ?? "MEDIUM") as Difficulty,
        status: (row.status ?? "DRAFT") as RecipeStatus,
        RecipeCategories: row.RecipeCategories ?? [],
        servings: row.servings ?? null,
        yieldQuantity: row.yieldQuantity ?? null,
        yieldUnit: (row.yieldUnit ?? null) as Unit | null,
        prepMinutes: row.prepMinutes ?? null,
        cookMinutes: row.cookMinutes ?? null,
      };

      if (existing) {
        // Update : delete + recreate lines/steps (plus simple que diff)
        await prisma.$transaction([
          prisma.recipeIngredient.deleteMany({
            where: { recipeId: existing.recipeid },
          }),
          prisma.recipeStep.deleteMany({
            where: { recipeId: existing.recipeid },
          }),
          prisma.recipe.update({
            where: { recipeid: existing.recipeid },
            data: {
              ...commonData,
              ingredients: {
                create: row.ingredients.map((line, idx) => ({
                  name: line.name,
                  description: line.description?.trim() || null,
                  ingredientId: line.ingredientId ?? null,
                  quantity: line.quantity ?? null,
                  unit: (line.unit ?? null) as Unit | null,
                  displayOrder: idx,
                })),
              },
              steps: {
                create: row.steps.map((s, idx) => ({
                  instruction: s.instruction,
                  durationMin: s.durationMin ?? null,
                  displayOrder: idx,
                })),
              },
            },
          }),
        ]);
        result.updated++;
      } else {
        // Create
        const maxOrder = await prisma.recipe.aggregate({
          where: { workspaceId },
          _max: { displayOrder: true },
        });
        const nextOrder = (maxOrder._max.displayOrder ?? -1) + 1;

        await prisma.recipe.create({
          data: {
            workspaceId,
            ...commonData,
            displayOrder: nextOrder,
            ingredients: {
              create: row.ingredients.map((line, idx) => ({
                name: line.name,
                description: line.description?.trim() || null,
                ingredientId: line.ingredientId ?? null,
                quantity: line.quantity ?? null,
                unit: (line.unit ?? null) as Unit | null,
                displayOrder: idx,
              })),
            },
            steps: {
              create: row.steps.map((s, idx) => ({
                instruction: s.instruction,
                durationMin: s.durationMin ?? null,
                displayOrder: idx,
              })),
            },
          },
        });
        result.created++;
      }
    } catch (e) {
      result.skipped++;
      result.errors.push({
        index,
        slug: (row as RecipeJsonRow).slug,
        message: e instanceof Error ? e.message : "Erreur inconnue.",
      });
    }
  }

  return result;
}