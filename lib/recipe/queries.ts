/*
path :           lib/recipe/queries.ts
tag :            ["recipe", "queries", "prisma", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Lectures Prisma isolées pour Recipe (scopées workspace).
                 ⚠️ Import dynamique de @/lib/db dans chaque fonction
                 (cf. Phase 5/Allergen : évite randomBytes au module load).

userStories :    ["*en tant qu'utilisateur je veux lister les recettes de mon workspace",
                  "*en tant qu'utilisateur je veux voir le détail d'une recette"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type {
  DifficultyValue,
  RecipeIngredientLine,
  RecipeInstructionLine,
  RecipeRef,
  RecipeRow,
  RecipeStatusValue,
} from "@/lib/recipe/types";

function mapRecipe(r: {
  recipeid: string;
  workspaceId: string | null;
  teamId: string | null;
  authorId: string | null;
  displayOrder: number;
  category: string | null;
  cuisine: string | null;
  difficulty: string;
  language: string | null;
  title: string;
  slug: string;
  description: string | null;
  RecipeCategories: string[];
  imageUrl: string | null;
  servings: number | null;
  yieldQuantity: unknown;
  yieldUnit: string | null;
  unitEstimatedCost: unknown;
  status: string;
  prepMinutes: number | null;
  cookMinutes: number | null;
  createdAt: Date;
  updatedAt: Date;
  ingredients: RecipeIngredientLine[];
  steps: RecipeInstructionLine[];
}): RecipeRow {
  return {
    recipeid: r.recipeid,
    workspaceId: r.workspaceId ?? "",
    teamId: r.teamId,
    authorId: r.authorId,
    displayOrder: r.displayOrder,
    category: r.category,
    cuisine: r.cuisine,
    difficulty: r.difficulty as DifficultyValue,
    language: r.language,
    title: r.title,
    slug: r.slug,
    description: r.description,
    RecipeCategories: r.RecipeCategories,
    imageUrl: r.imageUrl,
    servings: r.servings,
    yieldQuantity: r.yieldQuantity === null ? null : String(r.yieldQuantity),
    yieldUnit: r.yieldUnit,
    unitEstimatedCost:
      r.unitEstimatedCost === null ? null : String(r.unitEstimatedCost),
    status: r.status as RecipeStatusValue,
    prepMinutes: r.prepMinutes,
    cookMinutes: r.cookMinutes,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    ingredients: r.ingredients,
    steps: r.steps,
  };
}

export async function getRecipesByWorkspace(
  workspaceId: string,
): Promise<RecipeRow[]> {
  const { prisma } = await import("@/lib/db");

  const rows = await prisma.recipe.findMany({
    where: { workspaceId, deletedAt: null },
    orderBy: [{ displayOrder: "asc" }, { title: "asc" }],
    include: {
      ingredients: {
        orderBy: { displayOrder: "asc" },
        select: {
          id: true,
          recipeId: true,
          name: true,
          description: true,
          quantity: true,
          unit: true,
          displayOrder: true,
          ingredientId: true,
        },
      },
      steps: {
        orderBy: { displayOrder: "asc" },
        select: {
          id: true,
          recipeId: true,
          instruction: true,
          durationMin: true,
          displayOrder: true,
        },
      },
    },
  });

  return rows.map((r) =>
    mapRecipe({
      ...r,
      ingredients: r.ingredients.map((i) => ({
        ...i,
        quantity: i.quantity === null ? null : String(i.quantity),
      })),
    } as Parameters<typeof mapRecipe>[0]),
  );
}

export async function getRecipeByIdInWorkspace(
  recipeId: string,
  workspaceId: string,
): Promise<RecipeRow | null> {
  const { prisma } = await import("@/lib/db");

  const r = await prisma.recipe.findFirst({
    where: { recipeid: recipeId, workspaceId, deletedAt: null },
    include: {
      ingredients: {
        orderBy: { displayOrder: "asc" },
        select: {
          id: true,
          recipeId: true,
          name: true,
          description: true,
          quantity: true,
          unit: true,
          displayOrder: true,
          ingredientId: true,
        },
      },
      steps: {
        orderBy: { displayOrder: "asc" },
        select: {
          id: true,
          recipeId: true,
          instruction: true,
          durationMin: true,
          displayOrder: true,
        },
      },
    },
  });

  if (!r) return null;

  return mapRecipe({
    ...r,
    ingredients: r.ingredients.map((i) => ({
      ...i,
      quantity: i.quantity === null ? null : String(i.quantity),
    })),
  } as Parameters<typeof mapRecipe>[0]);
}

/**
 * Ingrédients du workspace pour le select du RecipeForm.
 * Retourne aussi defaultUnit + unitPrice pour le calcul de coût.
 */
export async function getWorkspaceIngredientsForRecipe(
  workspaceId: string,
): Promise<RecipeRef[]> {
  const { prisma } = await import("@/lib/db");

  const rows = await prisma.ingredient.findMany({
    where: { workspaceId },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      defaultUnit: true,
      unitPrice: true,
    },
  });

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    defaultUnit: r.defaultUnit,
    unitPrice: r.unitPrice.toString(),
  }));
}