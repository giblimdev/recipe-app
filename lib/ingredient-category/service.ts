/*
path :           lib/ingredient-category/service.ts
tag :            ["ingredient-category", "service", "transaction", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Logique métier du référentiel IngredientCategory.
                 - createIngredientCategory : assigne displayOrder = max+1,
                   catch P2002 (name unique global) → ActionError.conflict.
                 - updateIngredientCategory : catch P2002 / P2025.
                 - deleteIngredientCategory : BLOQUE si ingrédients rattachés
                   (>0) → ActionError.conflict(message explicite).
                 - reorderIngredientCategories : transaction $transaction,
                   met displayOrder = index de l'item fourni.

flow :           appelé uniquement par actions/ingredient-category/actions.ts.

ecosystem :      IngredientCategory = [...]
relatedFiles :   ["@/lib/ingredient-category/types.ts", "@/lib/errors/action-error.ts", "@/lib/db.ts"]
imports :        ["@/lib/db", "@/lib/errors/action-error", "@/lib/generated/prisma/client", "@/lib/ingredient-category/types"]
exports :        ["createIngredientCategory", "updateIngredientCategory", "deleteIngredientCategory", "reorderIngredientCategories"]
useBy :          ["@/actions/ingredient-category/actions.ts"]

userStories :    ["*en tant que super admin je veux un service qui bloque la suppression si la catégorie contient des ingrédients",
                  "*en tant que super admin je veux un message clair sur les conflits de nom"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/db";
import { ActionError } from "@/lib/errors/action-error";
import type {
  CreateIngredientCategoryInput,
  IngredientCategoryRow,
  UpdateIngredientCategoryInput,
} from "@/lib/ingredient-category/types";

export async function createIngredientCategory(
  input: CreateIngredientCategoryInput,
): Promise<IngredientCategoryRow> {
  try {
    const maxOrder = await prisma.ingredientCategory.aggregate({
      _max: { displayOrder: true },
    });
    const nextOrder = (maxOrder._max.displayOrder ?? -1) + 1;

    const created = await prisma.ingredientCategory.create({
      data: {
        name: input.name,
        description: input.description?.trim() || null,
        displayOrder: nextOrder,
      },
      include: { _count: { select: { ingredients: true } } },
    });

    return {
      id: created.id,
      name: created.name,
      description: created.description,
      displayOrder: created.displayOrder,
      createdAt: created.createdAt,
      updatedAt: created.updatedAt,
      ingredientCount: created._count.ingredients,
    };
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2002"
    ) {
      throw ActionError.conflict(
        "Une catégorie avec ce nom existe déjà.",
      );
    }
    throw e;
  }
}

export async function updateIngredientCategory(
  id: string,
  input: UpdateIngredientCategoryInput,
): Promise<IngredientCategoryRow> {
  try {
    const updated = await prisma.ingredientCategory.update({
      where: { id },
      data: {
        name: input.name,
        description: input.description?.trim() || null,
      },
      include: { _count: { select: { ingredients: true } } },
    });

    return {
      id: updated.id,
      name: updated.name,
      description: updated.description,
      displayOrder: updated.displayOrder,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
      ingredientCount: updated._count.ingredients,
    };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === "P2002") {
        throw ActionError.conflict(
          "Une catégorie avec ce nom existe déjà.",
        );
      }
      if (e.code === "P2025") {
        throw ActionError.notFound("Catégorie introuvable.");
      }
    }
    throw e;
  }
}

export async function deleteIngredientCategory(id: string): Promise<void> {
  const category = await prisma.ingredientCategory.findUnique({
    where: { id },
    include: { _count: { select: { ingredients: true } } },
  });

  if (!category) {
    throw ActionError.notFound("Catégorie introuvable.");
  }

  if (category._count.ingredients > 0) {
    throw ActionError.conflict(
      `Cette catégorie contient ${category._count.ingredients} ingrédient(s). Réaffectez-les avant de supprimer.`,
    );
  }

  await prisma.ingredientCategory.delete({ where: { id } });
}

export async function reorderIngredientCategories(
  items: { id: string; displayOrder: number }[],
): Promise<void> {
  await prisma.$transaction(
    items.map((item) =>
      prisma.ingredientCategory.update({
        where: { id: item.id },
        data: { displayOrder: item.displayOrder },
      }),
    ),
  );
}