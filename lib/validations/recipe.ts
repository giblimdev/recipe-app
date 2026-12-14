/*
path :           lib/validations/recipe.ts
tag :            ["validation", "zod", "recipe", "client-safe"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         false

role:            Schémas Zod pour Recipe. CLIENT-SAFE : utilise UNITS,
                 DIFFICULTIES, RECIPE_STATUSES de lib/constants.ts.
                 recipeIngredientSchema porte un `id` optionnel : sa présence
                 en base = UPDATE (préserve l'id), son absence = CREATE.
                 Expose les schémas et types nécessaires au formulaire,
                 aux Server Actions, à l'éditeur JSON (recipeIngredientsArraySchema),
                 et au format bulk import (recipeLineSchema, importRecipesSchema).

flow:            recipeCreateSchema.parse → payload validé ;
                 recipeUpdateSchema.parse({ ...input, id }) → payload maj ;
                 recipeIngredientsArraySchema.parse(json) → ingrédients
                 validés pour l'éditeur JSON.

ecosystem:       Recipe = [
                   "@/lib/constants.ts",
                   "@/lib/validations/ingredient.ts",
                   "@/lib/validations/recipe.ts",
                 ]
relatedFiles:    ["@/lib/constants.ts",
                  "@/lib/validations/ingredient.ts",
                  "@/lib/generated/prisma/client"]
imports:         ["zod",
                  "@/lib/generated/prisma/client",
                  "@/lib/constants",
                  "@/lib/validations/ingredient"]
exports:         ["recipeCreateSchema",
                  "RecipeCreateInput",
                  "CreateRecipeInput",
                  "recipeUpdateSchema",
                  "RecipeUpdateInput",
                  "UpdateRecipeInput",
                  "recipeIngredientSchema",
                  "RecipeIngredientInput",
                  "RecipeIngredientOutput",
                  "recipeIngredientsArraySchema",
                  "recipeStepLineSchema",
                  "RecipeStepLineInput",
                  "recipeLineSchema",
                  "RecipeLineInput",
                  "importRecipesSchema",
                  "ImportRecipesInput",
                  "BulkImportRecipesInput"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredients-json-editor.tsx"]

userStories:     ["*en tant qu'utilisateur je veux créer ou éditer une recette complète",
                  "*en tant qu'utilisateur je veux éditer les ingrédients en JSON et mettre à jour par id",
                  "*en tant que développeur je veux importer des recettes en JSON"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { z } from "zod";
import type {
  Difficulty,
  RecipeStatus,
  Unit,
} from "@/lib/generated/prisma/client";
import {
  DIFFICULTIES,
  RECIPE_STATUSES,
  UNITS,
} from "@/lib/constants";
import {
  ingredientLineSchema,
  type IngredientLineInput,
} from "@/lib/validations/ingredient";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function requiredString(min: number, max: number, field: string) {
  return z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? `${field} est requis`
          : `${field} doit être du texte`,
    })
    .trim()
    .min(min, `${field} doit contenir au moins ${min} caractère(s)`)
    .max(max, `${field} ne peut pas dépasser ${max} caractères`);
}

function optionalString(max: number, field: string) {
  return z
    .string()
    .trim()
    .max(max, `${field} ne peut pas dépasser ${max} caractères`)
    .transform((value) => (value === "" ? undefined : value))
    .nullish();
}

const displayOrderSchema = z
  .number({ error: "L'ordre doit être un nombre" })
  .int("L'ordre doit être un entier")
  .min(0, "L'ordre ne peut pas être négatif")
  .default(0);

// ─────────────────────────────────────────────────────────────────────────────
// Ingrédient de recette (formulaire + éditeur JSON + service)
// ─────────────────────────────────────────────────────────────────────────────

export const recipeIngredientSchema = z.object({
  /** id du RecipeIngredient en base. Présent = UPDATE, absent = CREATE. */
  id: z.cuid("Identifiant d'ingrédient invalide").optional(),
  name: requiredString(1, 120, "Le nom de l'ingrédient"),
  description: optionalString(500, "La description"),
  quantity: z
    .number({ error: "La quantité doit être un nombre" })
    .nonnegative("La quantité ne peut pas être négative")
    .nullable(),
  unit: z.enum(UNITS, { error: "Unité invalide" }).nullish(),
  displayOrder: displayOrderSchema,
  ingredientId: z.cuid("Identifiant d'ingrédient invalide").nullish(),
});

export type RecipeIngredientInput = z.input<typeof recipeIngredientSchema>;
export type RecipeIngredientOutput = z.output<typeof recipeIngredientSchema>;

/** Schéma array utilisé par l'éditeur JSON et la validation bulk. */
export const recipeIngredientsArraySchema = z.array(recipeIngredientSchema);

const recipeStepSchema = z.object({
  instruction: requiredString(1, 2000, "L'instruction"),
  durationMin: z
    .number({ error: "La durée doit être un nombre" })
    .int("La durée doit être un entier")
    .nonnegative("La durée ne peut pas être négative")
    .nullish(),
  displayOrder: displayOrderSchema,
});

// ─────────────────────────────────────────────────────────────────────────────
// Création / mise à jour (formulaire)
// ─────────────────────────────────────────────────────────────────────────────

export const recipeCreateSchema = z.object({
  title: requiredString(1, 200, "Le titre"),
  slug: requiredString(1, 200, "Le slug").optional(),
  description: optionalString(2000, "La description"),
  imageUrl: z.url("L'URL de l'image est invalide").nullish(),
  category: optionalString(80, "La catégorie"),
  cuisine: optionalString(80, "La cuisine"),
  difficulty: z
    .enum(DIFFICULTIES, { error: "Difficulté invalide" })
    .default("MEDIUM"),
  language: z
    .string()
    .trim()
    .max(10, "La langue ne peut pas dépasser 10 caractères")
    .default("fr"),
  servings: z
    .number({ error: "Le nombre de portions doit être un nombre" })
    .int("Le nombre de portions doit être un entier")
    .positive("Le nombre de portions doit être strictement positif")
    .nullish(),
  yieldQuantity: z
    .number({ error: "La quantité produite doit être un nombre" })
    .nonnegative("La quantité produite ne peut pas être négative")
    .nullish(),
  yieldUnit: z.enum(UNITS, { error: "Unité invalide" }).nullish(),
  unitEstimatedCost: z
    .number({ error: "Le coût estimé doit être un nombre" })
    .nonnegative("Le coût estimé ne peut pas être négatif")
    .nullish(),
  status: z
    .enum(RECIPE_STATUSES, { error: "Statut invalide" })
    .default("DRAFT"),
  prepMinutes: z
    .number({ error: "Le temps de préparation doit être un nombre" })
    .int("Le temps de préparation doit être un entier")
    .nonnegative("Le temps de préparation ne peut pas être négatif")
    .nullish(),
  cookMinutes: z
    .number({ error: "Le temps de cuisson doit être un nombre" })
    .int("Le temps de cuisson doit être un entier")
    .nonnegative("Le temps de cuisson ne peut pas être négatif")
    .nullish(),
  ingredients: z.array(recipeIngredientSchema).default([]),
  steps: z.array(recipeStepSchema).default([]),
});

export type RecipeCreateInput = z.input<typeof recipeCreateSchema>;
export type CreateRecipeInput = z.output<typeof recipeCreateSchema>;

export const recipeUpdateSchema = recipeCreateSchema.extend({
  id: z.cuid("Identifiant de recette invalide"),
});

export type RecipeUpdateInput = z.input<typeof recipeUpdateSchema>;
export type UpdateRecipeInput = z.output<typeof recipeUpdateSchema>;

// ─────────────────────────────────────────────────────────────────────────────
// Import JSON bulk
// ─────────────────────────────────────────────────────────────────────────────

export const recipeStepLineSchema = z.object({
  position: z
    .number({ error: "La position doit être un nombre" })
    .int("La position doit être un entier")
    .nonnegative("La position ne peut pas être négative"),
  instruction: requiredString(1, 2000, "L'instruction"),
  durationMin: z
    .number({ error: "La durée doit être un nombre" })
    .int("La durée doit être un entier")
    .nonnegative("La durée ne peut pas être négative")
    .nullable(),
});

export type RecipeStepLineInput = z.infer<typeof recipeStepLineSchema>;

export const recipeLineSchema = z.object({
  workspaceId: z.cuid("Identifiant de workspace invalide").nullable(),
  teamId: z.cuid("Identifiant d'équipe invalide").nullable(),
  title: requiredString(1, 200, "Le titre"),
  slug: requiredString(1, 200, "Le slug"),
  description: z.string().max(2000).nullable(),
  category: z.string().max(80).nullable(),
  cuisine: z.string().max(80).nullable(),
  difficulty: z.enum(DIFFICULTIES, { error: "Difficulté invalide" }),
  language: z.string().max(10).nullable(),
  status: z.enum(RECIPE_STATUSES, { error: "Statut invalide" }),
  prepMinutes: z.number().int().nonnegative().nullable(),
  cookMinutes: z.number().int().nonnegative().nullable(),
  servings: z.number().int().positive().nullable(),
  displayOrder: z.number().int().nonnegative().default(0),
  allergen: z.array(z.string().min(1)).default([]),
  ingredients: z
    .array(ingredientLineSchema)
    .min(1, "Au moins un ingrédient requis"),
  steps: z.array(recipeStepLineSchema).min(1, "Au moins une étape requise"),
});

export type RecipeLineInput = z.infer<typeof recipeLineSchema>;

export const importRecipesSchema = z.object({
  recipes: z.array(recipeLineSchema).min(1, "Au moins une recette requise"),
});

export type ImportRecipesInput = z.infer<typeof importRecipesSchema>;
export type BulkImportRecipesInput = ImportRecipesInput;

export type { IngredientLineInput };