/*
path :           lib/recipe/json-schema.ts
tag :            ["recipe", "json", "schemas", "zod", "client-safe", "batch"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Schémas Zod PURS pour l'import JSON des recettes
                 (client-safe — aucun import serveur). Reproduit exactement
                 RecipeJsonRow avec champs optionnels/Nullables pour la
                 permissivité JSON.
                 - recipeJsonIngredientSchema : ligne d'ingrédient importable
                   (name obligatoire, ingredientId/quantity/unit optionnels).
                 - recipeJsonStepSchema : instruction + durationMin?.
                 - recipeJsonRowSchema : recette complète.
                 - recipeJsonArraySchema : tableau de recettes (rétrocompat).
                 - recipeBatchMissingIngredientSchema (NOUVEAU) :
                   { name, defaultUnit?, reason? } — permet à l'IA de
                   signaler proactivement un ingrédient absent du référentiel
                   sans le mettre dans une recette.
                 - recipeBatchObjectSchema : { recipes, missingIngredients? }.
                 - recipeBatchImportSchema : union array / objet batch.
                   La transform est annotée `: RecipeBatchImport` pour que
                   les 2 branches aient le même type.

flow :           importé par json-import.ts, actions/recipe et
                 RecipeJsonManager (validation live).

ecosystem :      Recipe = [...]
relatedFiles :   ["@/lib/recipe/schemas.ts", "@/lib/recipe/types.ts"]
imports :        ["zod", "@/lib/recipe/schemas"]
exports :        ["recipeJsonIngredientSchema", "recipeJsonStepSchema", "recipeJsonRowSchema", "recipeJsonArraySchema", "recipeBatchMissingIngredientSchema", "recipeBatchObjectSchema", "recipeBatchImportSchema", "RecipeBatchImport", "RecipeBatchMissingIngredient"]
useBy :          ["@/lib/recipe/json-import.ts", "@/components/recipe/RecipeJsonManager.tsx"]

userStories :    ["*en tant qu'utilisateur je veux importer des recettes via JSON",
                  "*en tant qu'IA je veux générer un JSON valide de recettes",
                  "*en tant qu'IA je veux signaler les ingrédients manquants pour que l'utilisateur les crée avant de générer les recettes",
                  "*en tant qu'utilisateur je veux que le format soit rétrocompat avec l'ancien"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { z } from "zod";
import {
  UNIT_VALUES,
  DIFFICULTY_VALUES,
  STATUS_VALUES,
} from "@/lib/recipe/schemas";

/** Ligne d'ingrédient importable (name obligatoire, ID/quantity/unit opt.). */
export const recipeJsonIngredientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Le nom de l'ingrédient est requis.")
    .max(255, "Nom trop long (255 max)."),
  description: z
    .string()
    .trim()
    .max(1000, "Description trop longue (1000 max).")
    .optional()
    .nullable(),
  ingredientId: z.string().min(1).optional().nullable(),
  quantity: z
    .number()
    .min(0, "Quantité ne peut pas être négative.")
    .optional()
    .nullable(),
  unit: z.enum(UNIT_VALUES).optional().nullable(),
});

/** Étape importable. */
export const recipeJsonStepSchema = z.object({
  instruction: z
    .string()
    .trim()
    .min(1, "L'instruction est requise.")
    .max(2000, "Instruction trop longue (2000 max)."),
  durationMin: z
    .number()
    .int("Durée entière requise.")
    .min(0, "Durée ne peut pas être négative.")
    .optional()
    .nullable(),
});

/** Recette importable (miroir de RecipeJsonRow). */
export const recipeJsonRowSchema = z.object({
  id: z.string().min(1).optional(),
  title: z
    .string()
    .trim()
    .min(1, "Le titre est requis.")
    .max(255, "Titre trop long (255 max)."),
  slug: z
    .string()
    .trim()
    .min(1, "Le slug est requis.")
    .max(255, "Slug trop long (255 max).")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug invalide (a-z, 0-9, -)."),
  description: z
    .string()
    .trim()
    .max(2000, "Description trop longue (2000 max).")
    .optional()
    .nullable(),
  category: z.string().trim().max(100).optional().nullable(),
  cuisine: z.string().trim().max(100).optional().nullable(),
  difficulty: z.enum(DIFFICULTY_VALUES).optional(),
  status: z.enum(STATUS_VALUES).optional(),
  RecipeCategories: z
    .array(z.string().trim().min(1))
    .optional(),
  servings: z
    .number()
    .int()
    .min(1, "Servings doit être ≥ 1.")
    .optional()
    .nullable(),
  yieldQuantity: z.number().min(0).optional().nullable(),
  yieldUnit: z.enum(UNIT_VALUES).optional().nullable(),
  prepMinutes: z.number().int().min(0).optional().nullable(),
  cookMinutes: z.number().int().min(0).optional().nullable(),
  ingredients: z.array(recipeJsonIngredientSchema),
  steps: z.array(recipeJsonStepSchema),
});

/** Tableau de recettes (rétrocompat). */
export const recipeJsonArraySchema = z.array(recipeJsonRowSchema);

/* ------------------------------------------------------------------ */
/* Ingrédients manquants signalés par l'IA (proactif)                 */
/* ------------------------------------------------------------------ */

/**
 * Ingrédient que l'IA juge nécessaire mais absent du référentiel fourni.
 * L'IA l'ajoute dans `missingIngredients` (au lieu de l'inclure dans
 * `ingredients[]` d'une recette). L'utilisateur le crée via l'onglet
 * Ingrédients puis relance l'import.
 */
export const recipeBatchMissingIngredientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Le nom est requis.")
    .max(255, "Nom trop long (255 max)."),
  defaultUnit: z.enum(UNIT_VALUES).optional().nullable(),
  reason: z
    .string()
    .trim()
    .max(500, "Raison trop longue (500 max).")
    .optional(),
});

export type RecipeBatchMissingIngredient = z.infer<
  typeof recipeBatchMissingIngredientSchema
>;

/* ------------------------------------------------------------------ */
/* Batch object + union                                                */
/* ------------------------------------------------------------------ */

/** Objet batch (nouveau format extensible). */
export const recipeBatchObjectSchema = z.object({
  recipes: recipeJsonArraySchema,
  missingIngredients: z
    .array(recipeBatchMissingIngredientSchema)
    .optional(),
});

export type RecipeBatchImport = {
  recipes: z.infer<typeof recipeJsonRowSchema>[];
  missingIngredients?: RecipeBatchMissingIngredient[];
};

/**
 * Union : tableau brut OU objet { recipes, missingIngredients? }.
 * La transform est annotée pour que les 2 branches aient le même type.
 */
export const recipeBatchImportSchema = z.union([
  recipeBatchObjectSchema,
  recipeJsonArraySchema.transform(
    (arr): RecipeBatchImport => ({ recipes: arr }),
  ),
]);