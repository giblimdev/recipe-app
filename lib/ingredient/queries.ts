/*
path :           lib/ingredient/queries.ts
tag :            ["ingredient", "queries", "prisma", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Lectures Prisma isolées pour Ingredient (scopées workspace).
                 - getIngredientsByWorkspace(workspaceId)
                 - getIngredientByIdInWorkspace(id, workspaceId)
                 - getUsedInRecipes(ingredientId) : recettes qui référencent
                   cet ingrédient (via RecipeIngredient.ingredientId).

                 ⚠️ CRITIQUE — import dynamique de @/lib/db à l'INTÉRIEUR de
                 chaque fonction. Sinon lib/db.ts est chargé au moment du
                 module load (avant connection()) → randomBytes de PrismaNeon
                 hors scope protégé → erreur de prerender Next 16.

flow :           Server Component → query → await import(@/lib/db) → prisma.

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/lib/ingredient/types.ts", "@/lib/db.ts"]
imports :        ["@/lib/ingredient/types"]
exports :        ["getIngredientsByWorkspace", "getIngredientByIdInWorkspace", "getUsedInRecipes"]
useBy :          ["@/app/business/workspaces/[workspaceId]/ingredients/page.tsx",
                  "@/app/business/workspaces/[workspaceId]/ingredients/[ingredientId]/page.tsx",
                  "@/actions/ingredient/actions.ts"]

userStories :    ["*en tant qu'utilisateur je veux lister les ingrédients de mon workspace",
                  "*en tant qu'utilisateur je veux voir où mon ingrédient est utilisé"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type {
  IngredientRow,
  UsedInRecipe,
} from "@/lib/ingredient/types";

export async function getIngredientsByWorkspace(
  workspaceId: string,
): Promise<IngredientRow[]> {
  const { prisma } = await import("@/lib/db");

  const rows = await prisma.ingredient.findMany({
    where: { workspaceId },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    include: {
      allergens: { select: { id: true, name: true } },
      ingredientCategories: { select: { id: true, name: true } },
    },
  });

  return rows.map((r) => ({
    id: r.id,
    workspaceId: r.workspaceId ?? workspaceId, // where filtre déjà → non-null
    name: r.name,
    description: r.description,
    imageUrl: r.imageUrl,
    displayOrder: r.displayOrder,
    defaultUnit: r.defaultUnit,
    unitPrice: r.unitPrice.toString(),
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    allergens: r.allergens,
    categories: r.ingredientCategories,
  }));
}

export async function getIngredientByIdInWorkspace(
  id: string,
  workspaceId: string,
): Promise<IngredientRow | null> {
  const { prisma } = await import("@/lib/db");

  const r = await prisma.ingredient.findFirst({
    where: { id, workspaceId },
    include: {
      allergens: { select: { id: true, name: true } },
      ingredientCategories: { select: { id: true, name: true } },
    },
  });

  if (!r) return null;

  return {
    id: r.id,
    workspaceId: r.workspaceId ?? workspaceId,
    name: r.name,
    description: r.description,
    imageUrl: r.imageUrl,
    displayOrder: r.displayOrder,
    defaultUnit: r.defaultUnit,
    unitPrice: r.unitPrice.toString(),
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    allergens: r.allergens,
    categories: r.ingredientCategories,
  };
}

export async function getUsedInRecipes(
  ingredientId: string,
): Promise<UsedInRecipe[]> {
  const { prisma } = await import("@/lib/db");

  const ris = await prisma.recipeIngredient.findMany({
    where: { ingredientId },
    include: {
      recipe: {
        select: {
          recipeid: true,
          title: true,
          slug: true,
          workspaceId: true,
        },
      },
    },
  });

  return ris.map((ri) => ({
    recipeId: ri.recipe.recipeid,
    title: ri.recipe.title,
    slug: ri.recipe.slug,
    workspaceId: ri.recipe.workspaceId,
  }));
}