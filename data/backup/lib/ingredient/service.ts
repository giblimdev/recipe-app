/*
path :           lib/ingredient/service.ts
tag :            ["ingredient", "service", "transaction", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Logique métier Ingredient (strictement scopée workspace).
                 - createIngredient(workspaceId, input) : assigne displayOrder
                   = max+1, connect les allergènes et catégories.
                 - updateIngredient(id, workspaceId, input) : check workspace
                   (CROSS_WORKSPACE si mismatch), remplace les N:N via `set`.
                 - deleteIngredient(id, workspaceId) : check workspace, delete
                   (RecipeIngredient.ingredientId passe à null via SetNull →
                   pas de blocage, la cache `name` du RecipeIngredient reste).
                 - reorderIngredients(workspaceId, items) : transaction,
                   vérifie que chaque item appartient bien au workspace.

flow :           appelé uniquement par actions/ingredient/actions.ts.

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/lib/ingredient/types.ts", "@/lib/errors/action-error.ts", "@/lib/db.ts"]
imports :        ["@/lib/errors/action-error", "@/lib/ingredient/types"]
exports :        ["createIngredient", "updateIngredient", "deleteIngredient", "reorderIngredients"]
useBy :          ["@/actions/ingredient/actions.ts"]

userStories :    ["*en tant qu'utilisateur je veux un service qui garantit l'isolation workspace",
                  "*en tant qu'utilisateur je veux un message clair en cas de conflit cross-workspace"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { ActionError } from "@/lib/errors/action-error";
import type {
  CreateIngredientInput,
  IngredientRow,
  UpdateIngredientInput,
} from "@/lib/ingredient/types";

// Helper : charge le client Prisma dynamiquement (voir queries.ts pour la raison).
async function getPrisma() {
  const { prisma } = await import("@/lib/db");
  return prisma;
}

export async function createIngredient(
  workspaceId: string,
  input: CreateIngredientInput,
): Promise<IngredientRow> {
  const prisma = await getPrisma();

  const maxOrder = await prisma.ingredient.aggregate({
    where: { workspaceId },
    _max: { displayOrder: true },
  });
  const nextOrder = (maxOrder._max.displayOrder ?? -1) + 1;

  const created = await prisma.ingredient.create({
    data: {
      workspaceId,
      name: input.name,
      description: input.description?.trim() || null,
      defaultUnit: input.defaultUnit ?? null,
      unitPrice: input.unitPrice,
      displayOrder: nextOrder,
      allergens: {
        connect: input.allergenIds.map((id) => ({ id })),
      },
      ingredientCategories: {
        connect: input.categoryIds.map((id) => ({ id })),
      },
    },
    include: {
      allergens: { select: { id: true, name: true } },
      ingredientCategories: { select: { id: true, name: true } },
    },
  });

  return {
    id: created.id,
    workspaceId,
    name: created.name,
    description: created.description,
    imageUrl: created.imageUrl,
    displayOrder: created.displayOrder,
    defaultUnit: created.defaultUnit,
    unitPrice: created.unitPrice.toString(),
    createdAt: created.createdAt,
    updatedAt: created.updatedAt,
    allergens: created.allergens,
    categories: created.ingredientCategories,
  };
}

export async function updateIngredient(
  id: string,
  workspaceId: string,
  input: UpdateIngredientInput,
): Promise<IngredientRow> {
  const prisma = await getPrisma();

  // Scoping strict : refuse toute opération cross-workspace.
  const existing = await prisma.ingredient.findUnique({
    where: { id },
    select: { workspaceId: true },
  });
  if (!existing) throw ActionError.notFound("Ingrédient introuvable.");
  if (existing.workspaceId !== workspaceId) {
    throw ActionError.crossWorkspace(
      "Cet ingrédient appartient à un autre workspace.",
    );
  }

  const updated = await prisma.ingredient.update({
    where: { id },
    data: {
      name: input.name,
      description: input.description?.trim() || null,
      defaultUnit: input.defaultUnit ?? null,
      unitPrice: input.unitPrice,
      // `set` remplace l'ensemble de la relation N:N.
      allergens: { set: input.allergenIds.map((id) => ({ id })) },
      ingredientCategories: { set: input.categoryIds.map((id) => ({ id })) },
    },
    include: {
      allergens: { select: { id: true, name: true } },
      ingredientCategories: { select: { id: true, name: true } },
    },
  });

  return {
    id: updated.id,
    workspaceId,
    name: updated.name,
    description: updated.description,
    imageUrl: updated.imageUrl,
    displayOrder: updated.displayOrder,
    defaultUnit: updated.defaultUnit,
    unitPrice: updated.unitPrice.toString(),
    createdAt: updated.createdAt,
    updatedAt: updated.updatedAt,
    allergens: updated.allergens,
    categories: updated.ingredientCategories,
  };
}

export async function deleteIngredient(
  id: string,
  workspaceId: string,
): Promise<void> {
  const prisma = await getPrisma();

  const existing = await prisma.ingredient.findUnique({
    where: { id },
    select: { workspaceId: true },
  });
  if (!existing) throw ActionError.notFound("Ingrédient introuvable.");
  if (existing.workspaceId !== workspaceId) {
    throw ActionError.crossWorkspace(
      "Cet ingrédient appartient à un autre workspace.",
    );
  }

  // RecipeIngredient.ingredientId a onDelete: SetNull → la suppression de
  // l'ingrédient ne supprime pas les lignes de recettes, seul le lien est
  // rompu (le champ `name` en cache de RecipeIngredient reste intact).
  await prisma.ingredient.delete({ where: { id } });
}

export async function reorderIngredients(
  workspaceId: string,
  items: { id: string; displayOrder: number }[],
): Promise<void> {
  const prisma = await getPrisma();

  // Vérifie que tous les ids appartiennent bien au workspace AVANT la transaction.
  const ids = items.map((i) => i.id);
  const owned = await prisma.ingredient.count({
    where: { id: { in: ids }, workspaceId },
  });
  if (owned !== ids.length) {
    throw ActionError.crossWorkspace(
      "Un ou plusieurs ingrédients n'appartiennent pas à ce workspace.",
    );
  }

  await prisma.$transaction(
    items.map((item) =>
      prisma.ingredient.update({
        where: { id: item.id },
        data: { displayOrder: item.displayOrder },
      }),
    ),
  );
}