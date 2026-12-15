/*
path :           lib/recipe/json-import.ts
tag :            ["recipe", "json", "import", "helper", "batch"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Import JSON de recettes (batch ou array — union via
                 recipeBatchImportSchema).
                 - Résolution des ingrédients ROBUSTE :
                   1) ingredientId fourni → validé contre le workspace
                   2) sinon name → résolu insensible à la casse
                   3) si aucun des deux ne matche → ingrédient MANQUANT
                 - Soft fail par recette : si une recette a des ingrédients
                   manquants → skip + collecte dans result.missingIngredients.
                 - FUSION : les `missingIngredients[]` fournis par l'IA
                   (proactifs) sont ajoutés à la liste finale, dédupliqués
                   par nom (case-insensitive). Utile quand l'IA préfère
                   signaler un manquant sans l'inclure dans une recette.
                 - Match upsert recette : id fourni (puis slug).
                 - Préchargement de tous les ingrédients du workspace AVANT
                   la boucle (fix P2028).

                 ⚠️ Validation : construction manuelle du Record depuis
                 .issues (pas de .flatten() sur schéma array).

flow :           appelé uniquement par actions/recipe/actions.ts.

ecosystem :      Recipe = [...]
relatedFiles :   ["@/lib/recipe/json-schema.ts", "@/lib/recipe/types.ts", "@/lib/recipe/queries.ts", "@/lib/errors/action-error.ts", "@/lib/db.ts"]
imports :        ["@/lib/generated/prisma/client", "@/lib/recipe/types", "@/lib/recipe/json-schema", "@/lib/errors/action-error"]
exports :        ["importRecipesBatch"]
useBy :          ["@/actions/recipe/actions.ts"]

userStories :    ["*en tant qu'utilisateur je veux importer des recettes en masse via JSON",
                  "*en tant qu'utilisateur je veux utiliser les ingrédients existants du workspace",
                  "*en tant qu'IA je veux signaler proactivement des ingrédients manquants",
                  "*en tant qu'utilisateur je veux un message clair quand des ingrédients manquent"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { Unit, Difficulty, RecipeStatus } from "@/lib/generated/prisma/client";
import type {
  ImportRecipeResult,
  MissingIngredientRef,
  RecipeJsonRow,
} from "@/lib/recipe/types";
import { recipeBatchImportSchema } from "@/lib/recipe/json-schema";
import { ActionError } from "@/lib/errors/action-error";

async function getPrisma() {
  const { prisma } = await import("@/lib/db");
  return prisma;
}

/**
 * Import batch de recettes (array ou objet { recipes, missingIngredients? }).
 * Retourne un résultat détaillé avec missingIngredients (fusion IA + détectés).
 */
export async function importRecipesBatch(
  workspaceId: string,
  rawJson: unknown,
): Promise<ImportRecipeResult> {
  // 1. Validation Zod (union array / batch object)
  const parsed = recipeBatchImportSchema.safeParse(rawJson);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.length > 0 ? issue.path.join(".") : "_";
      if (!fieldErrors[key]) fieldErrors[key] = [];
      fieldErrors[key].push(issue.message);
    }
    throw ActionError.invalidData("JSON invalide.", fieldErrors);
  }

  const rows = parsed.data.recipes;
  const proactiveMissing = parsed.data.missingIngredients ?? [];
  const prisma = await getPrisma();

  // 2. Préchargement (ingrédients workspace + recettes existantes)
  const [workspaceIngredients, existingRecipes] = await Promise.all([
    prisma.ingredient.findMany({
      where: { workspaceId },
      select: { id: true, name: true, defaultUnit: true },
    }),
    prisma.recipe.findMany({
      where: { workspaceId, deletedAt: null },
      select: { recipeid: true, slug: true },
    }),
  ]);

  const ingredientById = new Map(workspaceIngredients.map((i) => [i.id, i]));
  const ingredientByLowerName = new Map(
    workspaceIngredients.map((i) => [i.name.toLowerCase(), i]),
  );
  const recipeById = new Map(existingRecipes.map((r) => [r.recipeid, r]));
  const recipeBySlug = new Map(existingRecipes.map((r) => [r.slug, r]));

  const result: ImportRecipeResult = {
    created: 0,
    updated: 0,
    skipped: 0,
    missingIngredients: [],
    errors: [],
  };

  // Agrégation des ingrédients manquants (par nom, case-insensitive)
  const missingByName = new Map<string, MissingIngredientRef>();

  // 2b. Ajout PROACTIF des ingrédients manquants fournis par l'IA
  //     (avant la boucle → dédupliqués automatiquement avec ceux détectés)
  for (const m of proactiveMissing) {
    // Si l'ingrédient existe déjà finalement → ignorer (l'IA s'est trompée)
    if (ingredientByLowerName.has(m.name.toLowerCase())) continue;

    const key = m.name.toLowerCase();
    const existing = missingByName.get(key);
    if (existing) {
      // déjà ajouté (théoriquement impossible car on est avant la boucle)
      if (m.reason && !existing.reason) existing.reason = m.reason;
      if (m.defaultUnit && !existing.defaultUnit)
        existing.defaultUnit = m.defaultUnit;
    } else {
      missingByName.set(key, {
        name: m.name,
        usedInSlugs: [],
        ...(m.reason ? { reason: m.reason } : {}),
        ...(m.defaultUnit ? { defaultUnit: m.defaultUnit } : {}),
      });
    }
  }

  // 3. Traitement par recette
  for (let index = 0; index < rows.length; index++) {
    const row = rows[index];

    try {
      // 3a. Résolution des ingrédients
      const resolvedLines: {
        name: string;
        description: string | null;
        ingredientId: string;
        quantity: number | null;
        unit: Unit | null;
      }[] = [];
      const missingForThisRecipe: string[] = [];

      for (const line of row.ingredients) {
        let resolvedId: string | null = null;

        if (line.ingredientId) {
          const found = ingredientById.get(line.ingredientId);
          if (found) resolvedId = found.id;
        }

        if (!resolvedId) {
          const found = ingredientByLowerName.get(line.name.toLowerCase());
          if (found) resolvedId = found.id;
        }

        if (resolvedId) {
          resolvedLines.push({
            name: line.name,
            description: line.description?.trim() || null,
            ingredientId: resolvedId,
            quantity: line.quantity ?? null,
            unit: (line.unit ?? null) as Unit | null,
          });
        } else {
          missingForThisRecipe.push(line.name);
        }
      }

      // Si ingrédients manquants → skip la recette + collecte
      if (missingForThisRecipe.length > 0) {
        for (const name of missingForThisRecipe) {
          const key = name.toLowerCase();
          const existing = missingByName.get(key);
          if (existing) {
            if (!existing.usedInSlugs.includes(row.slug)) {
              existing.usedInSlugs.push(row.slug);
            }
          } else {
            missingByName.set(key, {
              name,
              usedInSlugs: [row.slug],
            });
          }
        }
        result.skipped++;
        result.errors.push({
          index,
          slug: row.slug,
          message: `Ingrédient(s) manquant(s) : ${missingForThisRecipe.join(", ")}`,
        });
        continue;
      }

      // 3b. Create or update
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

      let existingId: string | null = null;
      if (row.id) {
        const byId = recipeById.get(row.id);
        if (byId) existingId = byId.recipeid;
      }
      if (!existingId) {
        const bySlug = recipeBySlug.get(row.slug);
        if (bySlug) existingId = bySlug.recipeid;
      }

      if (existingId) {
        await prisma.$transaction([
          prisma.recipeIngredient.deleteMany({
            where: { recipeId: existingId },
          }),
          prisma.recipeStep.deleteMany({ where: { recipeId: existingId } }),
          prisma.recipe.update({
            where: { recipeid: existingId },
            data: {
              ...commonData,
              ingredients: {
                create: resolvedLines.map((line, idx) => ({
                  ...line,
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
              create: resolvedLines.map((line, idx) => ({
                ...line,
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

  result.missingIngredients = Array.from(missingByName.values());
  return result;
}