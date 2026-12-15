/*
path :           lib/recipe/service.ts
tag :            ["recipe", "service", "transaction", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Logique métier Recipe (strictement scopée workspace).
                 - createRecipe : transaction, crée recipe + ingredient lines +
                   steps, calcule unitEstimatedCost.
                 - updateRecipe : check workspace (CROSS_WORKSPACE si mismatch),
                   remplace les lines/steps en delete-then-create.
                 - deleteRecipe : check workspace, hard delete.
                 - reorderRecipes : transaction + ownership check.

                 ⚠️ Import dynamique de @/lib/db via getPrisma() (cf. queries).

userStories :    ["*en tant qu'utilisateur je veux un service qui garantit l'isolation workspace"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { Unit, Difficulty, RecipeStatus } from "@/lib/generated/prisma/client";
import { ActionError } from "@/lib/errors/action-error";
import type {
  CreateRecipeInput,
  RecipeRow,
  UpdateRecipeInput,
} from "@/lib/recipe/types";
import { getRecipeByIdInWorkspace } from "@/lib/recipe/queries";

// Mapping de conversion d'unités (base + facteur).
const UNIT_FACTORS: Record<string, { base: string; factor: number }> = {
  G: { base: "g", factor: 1 },
  KG: { base: "g", factor: 1000 },
  ML: { base: "ml", factor: 1 },
  CL: { base: "ml", factor: 10 },
  L: { base: "ml", factor: 1000 },
  PIECE: { base: "piece", factor: 1 },
  CUILLERE_A_CAFE: { base: "ml", factor: 5 },
  CUILLERE_A_SOUPE: { base: "ml", factor: 15 },
  PINCEE: { base: "g", factor: 0.35 },
};

async function getPrisma() {
  const { prisma } = await import("@/lib/db");
  return prisma;
}

/**
 * Calcule unitEstimatedCost à partir des ingrédients référencés.
 * Retourne null si aucun ingrédient n'a de prix exploitable.
 */
async function computeEstimatedCost(
  workspaceId: string,
  ingredients: CreateRecipeInput["ingredients"],
): Promise<number | null> {
  const prisma = await getPrisma();
  const refIds = ingredients
    .map((i) => i.ingredientId)
    .filter((v): v is string => v !== null);
  if (refIds.length === 0) return null;

  const refs = await prisma.ingredient.findMany({
    where: { id: { in: refIds }, workspaceId },
    select: { id: true, defaultUnit: true, unitPrice: true },
  });
  const byId = new Map(refs.map((r) => [r.id, r]));

  let total = 0;
  let hasCost = false;

  for (const line of ingredients) {
    if (line.ingredientId === null || line.quantity === null) continue;
    const ref = byId.get(line.ingredientId);
    if (!ref) continue;

    const fromUnit = line.unit;
    const toUnit = ref.defaultUnit;
    if (fromUnit === null || toUnit === null) continue;

    const from = UNIT_FACTORS[fromUnit];
    const to = UNIT_FACTORS[toUnit];
    if (!from || !to || from.base !== to.base) continue;

    const qtyInDefault = (line.quantity * from.factor) / to.factor;
    total += qtyInDefault * Number(ref.unitPrice);
    hasCost = true;
  }

  return hasCost ? total : null;
}

export async function createRecipe(
  workspaceId: string,
  input: CreateRecipeInput,
): Promise<RecipeRow> {
  const prisma = await getPrisma();

  const maxOrder = await prisma.recipe.aggregate({
    where: { workspaceId },
    _max: { displayOrder: true },
  });
  const nextOrder = (maxOrder._max.displayOrder ?? -1) + 1;

  const estimatedCost = await computeEstimatedCost(
    workspaceId,
    input.ingredients,
  );

  const created = await prisma.recipe.create({
    data: {
      workspaceId,
      title: input.title,
      slug: input.slug,
      description: input.description?.trim() || null,
      category: input.category?.trim() || null,
      cuisine: input.cuisine?.trim() || null,
      difficulty: input.difficulty as Difficulty,
      status: input.status as RecipeStatus,
      RecipeCategories: input.RecipeCategories,
      servings: input.servings,
      yieldQuantity: input.yieldQuantity,
      yieldUnit: (input.yieldUnit ?? null) as Unit | null,
      prepMinutes: input.prepMinutes,
      cookMinutes: input.cookMinutes,
      unitEstimatedCost: estimatedCost,
      displayOrder: nextOrder,
      ingredients: {
        create: input.ingredients.map((line, index) => ({
          name: line.name,
          description: line.description?.trim() || null,
          ingredientId: line.ingredientId,
          quantity: line.quantity,
          unit: (line.unit ?? null) as Unit | null,
          displayOrder: index,
        })),
      },
      steps: {
        create: input.steps.map((step, index) => ({
          instruction: step.instruction,
          durationMin: step.durationMin,
          displayOrder: index,
        })),
      },
    },
  });

  const createdFull = await getRecipeByIdInWorkspace(
    created.recipeid,
    workspaceId,
  );
  if (!createdFull) throw ActionError.notFound("Recette introuvable après création.");
  return createdFull;
}

export async function updateRecipe(
  recipeId: string,
  workspaceId: string,
  input: UpdateRecipeInput,
): Promise<RecipeRow> {
  const prisma = await getPrisma();

  const existing = await prisma.recipe.findUnique({
    where: { recipeid: recipeId },
    select: { workspaceId: true },
  });
  if (!existing) throw ActionError.notFound("Recette introuvable.");
  if (existing.workspaceId !== workspaceId) {
    throw ActionError.crossWorkspace(
      "Cette recette appartient à un autre workspace.",
    );
  }

  const estimatedCost = await computeEstimatedCost(
    workspaceId,
    input.ingredients,
  );

  await prisma.$transaction([
    prisma.recipeIngredient.deleteMany({ where: { recipeId } }),
    prisma.recipeStep.deleteMany({ where: { recipeId } }),
    prisma.recipe.update({
      where: { recipeid: recipeId },
      data: {
        title: input.title,
        slug: input.slug,
        description: input.description?.trim() || null,
        category: input.category?.trim() || null,
        cuisine: input.cuisine?.trim() || null,
        difficulty: input.difficulty as Difficulty,
        status: input.status as RecipeStatus,
        RecipeCategories: input.RecipeCategories,
        servings: input.servings,
        yieldQuantity: input.yieldQuantity,
        yieldUnit: (input.yieldUnit ?? null) as Unit | null,
        prepMinutes: input.prepMinutes,
        cookMinutes: input.cookMinutes,
        unitEstimatedCost: estimatedCost,
        ingredients: {
          create: input.ingredients.map((line, index) => ({
            name: line.name,
            description: line.description?.trim() || null,
            ingredientId: line.ingredientId,
            quantity: line.quantity,
            unit: (line.unit ?? null) as Unit | null,
            displayOrder: index,
          })),
        },
        steps: {
          create: input.steps.map((step, index) => ({
            instruction: step.instruction,
            durationMin: step.durationMin,
            displayOrder: index,
          })),
        },
      },
    }),
  ]);

  const updated = await getRecipeByIdInWorkspace(recipeId, workspaceId);
  if (!updated) throw ActionError.notFound("Recette introuvable après update.");
  return updated;
}

export async function deleteRecipe(
  recipeId: string,
  workspaceId: string,
): Promise<void> {
  const prisma = await getPrisma();

  const existing = await prisma.recipe.findUnique({
    where: { recipeid: recipeId },
    select: { workspaceId: true },
  });
  if (!existing) throw ActionError.notFound("Recette introuvable.");
  if (existing.workspaceId !== workspaceId) {
    throw ActionError.crossWorkspace(
      "Cette recette appartient à un autre workspace.",
    );
  }

  // Hard delete — ingredients et steps partent en cascade (onDelete: Cascade).
  await prisma.recipe.delete({ where: { recipeid: recipeId } });
}

export async function reorderRecipes(
  workspaceId: string,
  items: { id: string; displayOrder: number }[],
): Promise<void> {
  const prisma = await getPrisma();

  const ids = items.map((i) => i.id);
  const owned = await prisma.recipe.count({
    where: { recipeid: { in: ids }, workspaceId },
  });
  if (owned !== ids.length) {
    throw ActionError.crossWorkspace(
      "Une ou plusieurs recettes n'appartiennent pas à ce workspace.",
    );
  }

  await prisma.$transaction(
    items.map((item) =>
      prisma.recipe.update({
        where: { recipeid: item.id },
        data: { displayOrder: item.displayOrder },
      }),
    ),
  );
}