/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service.ts
tag :            ["service", "recipe", "orchestration", "transaction", "duplication", "publication"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         false

role:            Orchestration métier du domaine Recipe. Transactions Prisma
                 pour : création avec ingrédients + étapes, mise à jour avec
                 préservation des ids d'ingrédients (update par id, create
                 pour ceux sans id, delete ciblé pour les retirés), duplication,
                 publication, archivage, soft-delete/restore, lecture enrichie
                 (findWithRelations) et liste paginée.
                 Reçoit en entrée les payloads VALIDÉS (CreateRecipeInput /
                 UpdateRecipeInput = z.output).

flow:            createRecipe → slug unique → $transaction → nested create.
                 updateRecipe → slug unique → delete ciblé ingrédients retirés
                 → create (sans id) + update (avec id) → update Recipe.
                 listRecipes → findMany + count → projectToCard.

ecosystem:       Recipe = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/allergen.service.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/cost.service.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/slug.service.ts",
                   "@/lib/constants.ts",
                   "@/lib/utils/units.ts",
                   "@/lib/validations/recipe.ts",
                   "@/types/recipe/index.ts",
                 ]
relatedFiles:    ["@/lib/db.ts",
                  "@/lib/validations/recipe.ts",
                  "@/types/recipe/index.ts",
                  "@/services/cost.service.ts",
                  "@/services/allergen.service.ts",
                  "@/services/slug.service.ts"]
imports:         ["@/lib/db",
                  "@/lib/generated/prisma/client",
                  "@/lib/validations/recipe",
                  "@/types/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/cost.service",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/allergen.service",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/slug.service"]
exports:         ["RecipeContext",
                  "RecipeFull",
                  "createRecipe",
                  "updateRecipe",
                  "softDeleteRecipe",
                  "restoreRecipe",
                  "publishRecipe",
                  "archiveRecipe",
                  "duplicateRecipe",
                  "findRecipeBySlug",
                  "listRecipes"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe.ts"]

userStories:     ["*en tant qu'utilisateur je veux créer une recette avec ingrédients et étapes de façon atomique",
                  "*en tant qu'utilisateur je veux modifier une recette sans perdre les ids de mes ingrédients"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { prisma } from "@/lib/db";
import {
  Prisma,
  RecipeStatus,
} from "@/lib/generated/prisma/client";
import type {
  CreateRecipeInput,
  UpdateRecipeInput,
} from "@/lib/validations/recipe";
import type {
  RecipeCardData,
  RecipeListFilters,
  RecipeListResult,
} from "@/types/recipe";
import { computeCost } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/cost.service";
import { aggregateAllergens } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/allergen.service";
import { generateUniqueSlug } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/slug.service";

export type RecipeContext = {
  userId: string;
  workspaceId: string;
  teamId: string;
};

const recipeInclude = {
  ingredients: {
    include: {
      ingredient: { include: { allergens: true } },
    },
    orderBy: { displayOrder: "asc" as const },
  },
  steps: { orderBy: { displayOrder: "asc" as const } },
} satisfies Prisma.RecipeInclude;

export type RecipeFull = Prisma.RecipeGetPayload<{ include: typeof recipeInclude }>;

function projectToCard(recipe: RecipeFull): RecipeCardData {
  const cost = computeCost(recipe);
  const allergens = aggregateAllergens(recipe);

  return {
    id: recipe.recipeid,
    slug: recipe.slug,
    title: recipe.title,
    imageUrl: recipe.imageUrl,
    category: recipe.category,
    cuisine: recipe.cuisine,
    difficulty: recipe.difficulty,
    status: recipe.status,
    servings: recipe.servings,
    prepMinutes: recipe.prepMinutes,
    cookMinutes: recipe.cookMinutes,
    costPerServing:
      cost.costPerServing ??
      (recipe.unitEstimatedCost != null ? Number(recipe.unitEstimatedCost) : null),
    allergenCodes: allergens.codes,
    updatedAt: recipe.updatedAt,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Création
// ─────────────────────────────────────────────────────────────────────────────

export async function createRecipe(input: {
  context: RecipeContext;
  data: CreateRecipeInput;
}): Promise<RecipeFull> {
  const { context, data } = input;

  const slug =
    data.slug ??
    (await generateUniqueSlug(prisma, context.workspaceId, data.title));

  return prisma.$transaction(async (tx) => {
    if (data.slug) {
      const conflict = await tx.recipe.findFirst({
        where: { workspaceId: context.workspaceId, slug: data.slug },
        select: { recipeid: true },
      });
      if (conflict) {
        throw new Error("Ce slug est déjà utilisé dans cet espace");
      }
    }

    return tx.recipe.create({
      data: {
        title: data.title,
        slug,
        description: data.description ?? null,
        imageUrl: data.imageUrl ?? null,
        category: data.category ?? null,
        cuisine: data.cuisine ?? null,
        difficulty: data.difficulty,
        language: data.language ?? null,
        servings: data.servings ?? null,
        yieldQuantity: data.yieldQuantity ?? null,
        yieldUnit: data.yieldUnit ?? null,
        unitEstimatedCost: data.unitEstimatedCost ?? null,
        status: data.status,
        prepMinutes: data.prepMinutes ?? null,
        cookMinutes: data.cookMinutes ?? null,
        workspaceId: context.workspaceId,
        teamId: context.teamId,
        authorId: context.userId,
        ingredients: {
          create: data.ingredients.map((ing, index) => ({
            name: ing.name,
            description: ing.description ?? null,
            quantity: ing.quantity ?? null,
            unit: ing.unit ?? null,
            displayOrder: ing.displayOrder || index,
            ingredientId: ing.ingredientId ?? null,
          })),
        },
        steps: {
          create: data.steps.map((step, index) => ({
            instruction: step.instruction,
            durationMin: step.durationMin ?? null,
            displayOrder: step.displayOrder || index,
          })),
        },
      },
      include: recipeInclude,
    });
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Mise à jour — préserve les ids d'ingrédients existants
// ─────────────────────────────────────────────────────────────────────────────

export async function updateRecipe(input: {
  context: RecipeContext;
  id: string;
  data: Omit<UpdateRecipeInput, "id">;
}): Promise<RecipeFull> {
  const { context, id, data } = input;

  return prisma.$transaction(async (tx) => {
    const existing = await tx.recipe.findUnique({
      where: { recipeid: id },
      select: { recipeid: true, workspaceId: true, slug: true, title: true },
    });
    if (!existing || existing.workspaceId !== context.workspaceId) {
      throw new Error("Recette introuvable");
    }

    let slug = existing.slug;
    if (data.slug && data.slug !== existing.slug) {
      const conflict = await tx.recipe.findFirst({
        where: {
          workspaceId: context.workspaceId,
          slug: data.slug,
          NOT: { recipeid: id },
        },
        select: { recipeid: true },
      });
      if (conflict) {
        throw new Error("Ce slug est déjà utilisé dans cet espace");
      }
      slug = data.slug;
    } else if (data.title && data.title !== existing.title && !data.slug) {
      slug = await generateUniqueSlug(tx, context.workspaceId, data.title, id);
    }

    // ── Ingrédients : update par id, create sans id, delete pour ceux
    // absents du payload. Préserve les ids entre deux saves.
    if (data.ingredients !== undefined) {
      const incomingIds = data.ingredients
        .map((ing) => ing.id)
        .filter(
          (ingId): ingId is string =>
            typeof ingId === "string" && ingId.length > 0,
        );

      await tx.recipeIngredient.deleteMany({
        where: {
          recipeId: id,
          ...(incomingIds.length > 0 ? { id: { notIn: incomingIds } } : {}),
        },
      });
    }

    // ── Étapes : pas d'id dans le schéma → delete + recreate
    if (data.steps !== undefined) {
      await tx.recipeStep.deleteMany({ where: { recipeId: id } });
    }

    return tx.recipe.update({
      where: { recipeid: id },
      data: {
        title: data.title,
        slug,
        description: data.description,
        imageUrl: data.imageUrl,
        category: data.category,
        cuisine: data.cuisine,
        difficulty: data.difficulty,
        language: data.language,
        servings: data.servings,
        yieldQuantity: data.yieldQuantity,
        yieldUnit: data.yieldUnit,
        unitEstimatedCost: data.unitEstimatedCost,
        status: data.status,
        prepMinutes: data.prepMinutes,
        cookMinutes: data.cookMinutes,
        ingredients: data.ingredients
          ? {
              create: data.ingredients
                .filter((ing) => !ing.id)
                .map((ing, index) => ({
                  name: ing.name,
                  description: ing.description ?? null,
                  quantity: ing.quantity ?? null,
                  unit: ing.unit ?? null,
                  displayOrder: ing.displayOrder || index,
                  ingredientId: ing.ingredientId ?? null,
                })),
              update: data.ingredients
                .filter(
                  (ing): ing is typeof ing & { id: string } => !!ing.id,
                )
                .map((ing) => ({
                  where: { id: ing.id },
                  data: {
                    name: ing.name,
                    description: ing.description ?? null,
                    quantity: ing.quantity ?? null,
                    unit: ing.unit ?? null,
                    displayOrder: ing.displayOrder ?? 0,
                    ingredientId: ing.ingredientId ?? null,
                  },
                })),
            }
          : undefined,
        steps: data.steps
          ? {
              create: data.steps.map((step, index) => ({
                instruction: step.instruction,
                durationMin: step.durationMin ?? null,
                displayOrder: step.displayOrder || index,
              })),
            }
          : undefined,
      },
      include: recipeInclude,
    });
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Statut : soft delete, restore, publish, archive
// ─────────────────────────────────────────────────────────────────────────────

async function assertOwnership(
  recipeId: string,
  workspaceId: string,
): Promise<void> {
  const found = await prisma.recipe.findUnique({
    where: { recipeid: recipeId },
    select: { workspaceId: true },
  });
  if (!found || found.workspaceId !== workspaceId) {
    throw new Error("Recette introuvable");
  }
}

export async function softDeleteRecipe(input: {
  context: RecipeContext;
  id: string;
}): Promise<void> {
  await assertOwnership(input.id, input.context.workspaceId);
  await prisma.recipe.update({
    where: { recipeid: input.id },
    data: { deletedAt: new Date() },
  });
}

export async function restoreRecipe(input: {
  context: RecipeContext;
  id: string;
}): Promise<void> {
  await assertOwnership(input.id, input.context.workspaceId);
  await prisma.recipe.update({
    where: { recipeid: input.id },
    data: { deletedAt: null },
  });
}

export async function publishRecipe(input: {
  context: RecipeContext;
  id: string;
}): Promise<void> {
  await assertOwnership(input.id, input.context.workspaceId);
  await prisma.recipe.update({
    where: { recipeid: input.id },
    data: { status: RecipeStatus.PUBLISHED },
  });
}

export async function archiveRecipe(input: {
  context: RecipeContext;
  id: string;
}): Promise<void> {
  await assertOwnership(input.id, input.context.workspaceId);
  await prisma.recipe.update({
    where: { recipeid: input.id },
    data: { status: RecipeStatus.ARCHIVED },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Duplication
// ─────────────────────────────────────────────────────────────────────────────

export async function duplicateRecipe(input: {
  context: RecipeContext;
  id: string;
}): Promise<RecipeFull> {
  const { context, id } = input;

  return prisma.$transaction(async (tx) => {
    const source = await tx.recipe.findUnique({
      where: { recipeid: id },
      include: { ingredients: true, steps: true },
    });
    if (!source || source.workspaceId !== context.workspaceId) {
      throw new Error("Recette introuvable");
    }
    if (source.deletedAt) {
      throw new Error("Impossible de dupliquer une recette supprimée");
    }

    const title = `${source.title} (copie)`;
    const slug = await generateUniqueSlug(tx, context.workspaceId, title);

    return tx.recipe.create({
      data: {
        title,
        slug,
        description: source.description,
        imageUrl: source.imageUrl,
        category: source.category,
        cuisine: source.cuisine,
        difficulty: source.difficulty,
        language: source.language,
        servings: source.servings,
        yieldQuantity: source.yieldQuantity,
        yieldUnit: source.yieldUnit,
        unitEstimatedCost: source.unitEstimatedCost,
        status: RecipeStatus.DRAFT,
        prepMinutes: source.prepMinutes,
        cookMinutes: source.cookMinutes,
        workspaceId: context.workspaceId,
        teamId: context.teamId,
        authorId: context.userId,
        ingredients: {
          create: source.ingredients.map((ing) => ({
            name: ing.name,
            description: ing.description,
            quantity: ing.quantity,
            unit: ing.unit,
            displayOrder: ing.displayOrder,
            ingredientId: ing.ingredientId,
          })),
        },
        steps: {
          create: source.steps.map((step) => ({
            instruction: step.instruction,
            durationMin: step.durationMin,
            displayOrder: step.displayOrder,
          })),
        },
      },
      include: recipeInclude,
    });
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Lectures
// ─────────────────────────────────────────────────────────────────────────────

export async function findRecipeBySlug(input: {
  context: RecipeContext;
  slug: string;
}): Promise<RecipeFull | null> {
  return prisma.recipe.findFirst({
    where: {
      workspaceId: input.context.workspaceId,
      teamId: input.context.teamId,
      slug: input.slug,
      deletedAt: null,
    },
    include: recipeInclude,
  });
}

export async function listRecipes(input: {
  context: RecipeContext;
  filters: RecipeListFilters;
}): Promise<RecipeListResult> {
  const { context, filters } = input;

  const where: Prisma.RecipeWhereInput = {
    workspaceId: context.workspaceId,
    teamId: context.teamId,
    deletedAt: null,
  };
  if (filters.status) where.status = filters.status;
  if (filters.difficulty) where.difficulty = filters.difficulty;
  if (filters.category) where.category = filters.category;
  if (filters.cuisine) where.cuisine = filters.cuisine;
  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search, mode: "insensitive" } },
      { description: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  const orderBy: Prisma.RecipeOrderByWithRelationInput =
    filters.sortBy === "title"
      ? { title: filters.sortDir }
      : { [filters.sortBy]: filters.sortDir };

  const skip = (filters.page - 1) * filters.pageSize;

  const [rows, total] = await prisma.$transaction([
    prisma.recipe.findMany({
      where,
      orderBy,
      skip,
      take: filters.pageSize,
      include: recipeInclude,
    }),
    prisma.recipe.count({ where }),
  ]);

  return {
    items: rows.map(projectToCard),
    total,
    page: filters.page,
    pageSize: filters.pageSize,
    totalPages: Math.max(1, Math.ceil(total / filters.pageSize)),
  };
}