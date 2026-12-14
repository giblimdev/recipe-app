/*
path :           app/(app)/business/reciepe/actions.ts
tag :            ["recipe", "action", "crud", "server-action"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Actions CRUD pour Recipe (create, update, soft delete,
                 restore, hard delete, import). Chaque mutation valide l'entrée
                 via Zod, écrit dans prisma.recipe (colonnes) + recrée les
                 relations recipe.ingredients et recipe.steps dans une
                 transaction. Revalide les chemins touchés.

flow:            createRecipe → parse(createRecipeSchema) → prisma.recipe.create
                 (nested create ingredients/steps) → revalidatePath
                 updateRecipe → parse(updateRecipeSchema) → transaction
                 (deleteMany relations + update + createMany) → revalidatePath
                 softDelete/hardDelete/restore → update/delete → revalidatePath
                 importRecipes → parse(importRecipesSchema) → createMany loop

ecosystem:       Recipe = [
                   "@/app/(app)/business/reciepe/[id]/edit/page.tsx",
                   "@/app/(app)/business/reciepe/[id]/page.tsx",
                   "@/app/(app)/business/reciepe/actions.ts",
                   "@/app/(app)/business/reciepe/new/page.tsx",
                   "@/app/(app)/business/reciepe/page.tsx",
                   "@/app/(app)/business/reciepe/trash/page.tsx",
                   "@/components/recipe/DeleteRecipeButton.tsx",
                   "@/components/recipe/HardDeleteRecipeButton.tsx",
                   "@/components/recipe/RecipeCard.tsx",
                   "@/components/recipe/RecipeForm.tsx",
                   "@/components/recipe/RecipeImportExport.tsx",
                   "@/components/recipe/RestoreRecipeButton.tsx",
                   "@/lib/recipe/serialize-recipes.ts",
                   "@/lib/validations/recipe.ts",
                 ]
relatedFiles:    ["@/lib/db",
                  "@/lib/validations/recipe.ts",
                  "@/components/recipe/RecipeForm.tsx"]
imports:         ["next/cache",
                  "@/lib/db",
                  "@/lib/validations/recipe"]
exports:         ["createRecipe",
                  "updateRecipe",
                  "softDeleteRecipe",
                  "restoreRecipe",
                  "hardDeleteRecipe",
                  "importRecipes"]
useBy:           ["@/components/recipe/RecipeForm.tsx",
                  "@/components/recipe/DeleteRecipeButton.tsx",
                  "@/components/recipe/RestoreRecipeButton.tsx",
                  "@/components/recipe/HardDeleteRecipeButton.tsx",
                  "@/components/recipe/RecipeImportExport.tsx"]

userStories:     ["*en tant qu'utilisateur je veux créer/éditer/supprimer des recettes"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  createRecipeSchema,
  updateRecipeSchema,
  importRecipesSchema,
  type CreateRecipeInput,
  type UpdateRecipeInput,
  type ImportRecipesInput,
} from "@/lib/validations/recipe";

const LIST_PATH = "/business/reciepe";
const TRASH_PATH = "/business/reciepe/trash";

function revalidateRecipePaths(id?: string) {
  revalidatePath(LIST_PATH);
  revalidatePath(TRASH_PATH);
  if (id) {
    revalidatePath(`${LIST_PATH}/${id}`);
    revalidatePath(`${LIST_PATH}/${id}/edit`);
  }
}

export async function createRecipe(input: CreateRecipeInput) {
  const data = createRecipeSchema.parse(input);

  const created = await prisma.recipe.create({
    data: {
      workspaceId: data.workspaceId ?? null,
      teamId: data.teamId ?? null,
      displayOrder: data.displayOrder,
      category: data.category,
      cuisine: data.cuisine,
      difficulty: data.difficulty,
      language: data.language,
      title: data.title,
      slug: data.slug,
      description: data.description ?? null,
      status: data.status,
      prepMinutes: data.prepMinutes ?? null,
      cookMinutes: data.cookMinutes ?? null,
      servings: data.servings ?? null,
      allergen: data.allergen,
      ingredients: {
        create: data.ingredients.map((ing) => ({
          ingredientCategory: ing.ingredientCategory,
          name: ing.name,
          description: ing.description ?? null,
          quantity: ing.quantity ?? null,
          unit: ing.unit ?? null,
          position: ing.position,
          allergen: ing.allergen,
        })),
      },
      steps: {
        create: data.steps.map((step) => ({
          position: step.position,
          instruction: step.instruction,
          durationMin: step.durationMin ?? null,
        })),
      },
    },
    select: { id: true },
  });

  revalidateRecipePaths(created.id);
  return { ok: true as const, id: created.id };
}

export async function updateRecipe(input: UpdateRecipeInput) {
  const data = updateRecipeSchema.parse(input);

  await prisma.$transaction(async (tx) => {
    await tx.recipeIngredient.deleteMany({ where: { recipeId: data.id } });
    await tx.recipeStep.deleteMany({ where: { recipeId: data.id } });

    await tx.recipe.update({
      where: { id: data.id },
      data: {
        workspaceId: data.workspaceId ?? null,
        teamId: data.teamId ?? null,
        displayOrder: data.displayOrder,
        category: data.category,
        cuisine: data.cuisine,
        difficulty: data.difficulty,
        language: data.language,
        title: data.title,
        slug: data.slug,
        description: data.description ?? null,
        status: data.status,
        prepMinutes: data.prepMinutes ?? null,
        cookMinutes: data.cookMinutes ?? null,
        servings: data.servings ?? null,
        allergen: data.allergen,
        ingredients: {
          create: data.ingredients.map((ing) => ({
            ingredientCategory: ing.ingredientCategory,
            name: ing.name,
            description: ing.description ?? null,
            quantity: ing.quantity ?? null,
            unit: ing.unit ?? null,
            position: ing.position,
            allergen: ing.allergen,
          })),
        },
        steps: {
          create: data.steps.map((step) => ({
            position: step.position,
            instruction: step.instruction,
            durationMin: step.durationMin ?? null,
          })),
        },
      },
    });
  });

  revalidateRecipePaths(data.id);
  return { ok: true as const, id: data.id };
}

export async function softDeleteRecipe(id: string) {
  await prisma.recipe.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  revalidateRecipePaths(id);
  return { ok: true as const };
}

export async function restoreRecipe(id: string) {
  await prisma.recipe.update({
    where: { id },
    data: { deletedAt: null },
  });
  revalidateRecipePaths(id);
  return { ok: true as const };
}

export async function hardDeleteRecipe(id: string) {
  await prisma.recipe.delete({ where: { id } });
  revalidateRecipePaths(id);
  return { ok: true as const };
}

export async function importRecipes(input: ImportRecipesInput) {
  const { recipes } = importRecipesSchema.parse(input);

  const created: string[] = [];
  for (const recipe of recipes) {
    const row = await prisma.recipe.create({
      data: {
        displayOrder: recipe.displayOrder,
        category: recipe.category,
        cuisine: recipe.cuisine,
        difficulty: recipe.difficulty,
        language: recipe.language,
        title: recipe.title,
        slug: recipe.slug,
        description: recipe.description ?? null,
        status: recipe.status,
        prepMinutes: recipe.prepMinutes ?? null,
        cookMinutes: recipe.cookMinutes ?? null,
        servings: recipe.servings ?? null,
        allergen: recipe.allergen,
        ingredients: {
          create: recipe.ingredients.map((ing) => ({
            ingredientCategory: ing.ingredientCategory,
            name: ing.name,
            description: ing.description ?? null,
            quantity: ing.quantity ?? null,
            unit: ing.unit ?? null,
            position: ing.position,
            allergen: ing.allergen,
          })),
        },
        steps: {
          create: recipe.steps.map((step) => ({
            position: step.position,
            instruction: step.instruction,
            durationMin: step.durationMin ?? null,
          })),
        },
      },
      select: { id: true },
    });
    created.push(row.id);
  }

  revalidateRecipePaths();
  return { ok: true as const, ids: created };
}