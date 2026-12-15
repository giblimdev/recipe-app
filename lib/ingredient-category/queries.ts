/*
path :           lib/ingredient-category/queries.ts
tag :            ["ingredient-category", "queries", "prisma", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Lectures Prisma isolées pour IngredientCategory.
                 - getAllIngredientCategories() : liste ordonnée par
                   displayOrder + _count.ingredients.
                 - getIngredientCategoryById(id) : ligne unique + count.
                 - getCategoryIngredients(id) : ingrédients rattachés,
                   avec nom du workspace (nullable si ingrédient global) et
                   Decimal(unitPrice) sérialisé en string pour passage client.

flow :           appelé par les Server Components / Actions.

ecosystem :      IngredientCategory = [...]
relatedFiles :   ["@/lib/ingredient-category/types.ts", "@/lib/db.ts"]
imports :        ["@/lib/db", "@/lib/ingredient-category/types"]
exports :        ["getAllIngredientCategories", "getIngredientCategoryById", "getCategoryIngredients"]
useBy :          ["@/app/superadmin/ingredient-categories/page.tsx", "@/app/superadmin/ingredient-categories/[catIngId]/page.tsx", "@/actions/ingredient-category/actions.ts"]

userStories :    ["*en tant que super admin je veux lister les catégories et leurs ingrédients"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { prisma } from "@/lib/db";
import type {
  IngredientCategoryRow,
  IngredientSummary,
} from "@/lib/ingredient-category/types";

export async function getAllIngredientCategories(): Promise<
  IngredientCategoryRow[]
> {
  const rows = await prisma.ingredientCategory.findMany({
    orderBy: { displayOrder: "asc" },
    include: {
      _count: { select: { ingredients: true } },
    },
  });

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    displayOrder: r.displayOrder,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    ingredientCount: r._count.ingredients,
  }));
}

export async function getIngredientCategoryById(
  id: string,
): Promise<IngredientCategoryRow | null> {
  const r = await prisma.ingredientCategory.findUnique({
    where: { id },
    include: {
      _count: { select: { ingredients: true } },
    },
  });

  if (!r) return null;

  return {
    id: r.id,
    name: r.name,
    description: r.description,
    displayOrder: r.displayOrder,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    ingredientCount: r._count.ingredients,
  };
}

export async function getCategoryIngredients(
  categoryId: string,
): Promise<IngredientSummary[]> {
  const rows = await prisma.ingredient.findMany({
    where: {
      ingredientCategories: { some: { id: categoryId } },
    },
    orderBy: { displayOrder: "asc" },
    include: {
      workspace: { select: { name: true } },
    },
  });

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    imageUrl: r.imageUrl,
    workspaceId: r.workspaceId,
    workspaceName: r.workspace?.name ?? null,
    defaultUnit: r.defaultUnit,
    unitPrice: r.unitPrice.toString(),
  }));
}