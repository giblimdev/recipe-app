/*
path :           lib/validations/ingredient.ts
tag :            ["validation", "zod", "ingredient", "category", "allergen", "client-safe"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         false

role:            Schémas Zod pour Ingredient, IngredientCategory et Allergen.
                 Messages d'erreur FR par champ. CLIENT-SAFE : utilise UNITS
                 de lib/constants.ts au lieu d'importer l'enum Prisma runtime.
                 Couvre les champs métier (unité par défaut, prix) et les
                 relations (allergènes, catégories) validées en CUID.
                 Compatible Zod 4 (option `error` à la place de `errorMap`,
                 `invalid_type_error` et `required_error`).
                 Expose aussi les schémas d'import JSON bulk
                 (ingredientLineSchema, importIngredientsSchema) utilisés par
                 lib/ingredient/serialize-ingredients.ts et
                 lib/json-templates/ingredient.ts.

flow:            ingredientSchema.parse(input) → ingrédient validé prêt à
                 persister ; ingredientCategorySchema / allergenSchema
                 valident les référentiels administrables ;
                 importIngredientsSchema.parse(json) → payload bulk prêt.

ecosystem:       Ingredient = [
                   "@/lib/constants.ts",
                   "@/lib/validations/ingredient.ts",
                 ]
relatedFiles:    ["@/lib/constants.ts",
                  "@/lib/generated/prisma/client"]
imports:         ["zod",
                  "@/lib/generated/prisma/client",
                  "@/lib/constants"]
exports:         ["ingredientSchema",
                  "IngredientInput",
                  "ingredientCategorySchema",
                  "IngredientCategoryInput",
                  "allergenSchema",
                  "AllergenInput",
                  "INGREDIENT_CATEGORY_CODES",
                  "IngredientCategoryCode",
                  "ingredientLineSchema",
                  "IngredientLineInput",
                  "importIngredientsSchema",
                  "ImportIngredientsInput",
                  "BulkImportIngredientsInput"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/allergen.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/IngredientCategory.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-form.tsx",
                  "@/lib/ingredient/serialize-ingredients.ts",
                  "@/lib/json-templates/ingredient.ts"]

userStories:     ["*en tant qu'utilisateur je veux des messages d'erreur clairs quand je crée un ingrédient, une catégorie ou un allergène",
                  "*en tant que développeur je veux exporter/importer les ingrédients d'une recette en JSON"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { z } from "zod";
import type { Unit } from "@/lib/generated/prisma/client";
import { UNITS } from "@/lib/constants";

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

export const ingredientSchema = z.object({
  name: requiredString(1, 120, "Le nom"),
  description: optionalString(1000, "La description"),
  imageUrl: z.url("L'URL de l'image est invalide").nullish(),
  defaultUnit: z.enum(UNITS, { error: "Unité par défaut invalide" }).nullish(),
  unitPrice: z
    .number({ error: "Le prix unitaire doit être un nombre" })
    .min(0, "Le prix unitaire ne peut pas être négatif")
    .max(1_000_000, "Le prix unitaire est trop élevé"),
  displayOrder: displayOrderSchema,
  allergenIds: z
    .array(z.cuid("Identifiant d'allergène invalide"))
    .max(14, "Un ingrédient ne peut pas avoir plus de 14 allergènes")
    .default([]),
  categoryIds: z
    .array(z.cuid("Identifiant de catégorie invalide"))
    .max(15, "Un ingrédient ne peut pas avoir plus de 15 catégories")
    .default([]),
});

export type IngredientInput = z.infer<typeof ingredientSchema>;

export const ingredientCategorySchema = z.object({
  name: requiredString(1, 80, "Le nom de la catégorie"),
  description: optionalString(500, "La description"),
  displayOrder: displayOrderSchema,
});

export type IngredientCategoryInput = z.infer<typeof ingredientCategorySchema>;

export const allergenSchema = z.object({
  name: requiredString(1, 120, "Le nom de l'allergène"),
  description: optionalString(500, "La description"),
  displayOrder: displayOrderSchema,
});

export type AllergenInput = z.infer<typeof allergenSchema>;

// ─────────────────────────────────────────────────────────────────────────────
// Import JSON bulk — consommé par lib/ingredient/serialize-ingredients.ts
// et lib/json-templates/ingredient.ts
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Codes de catégorie d'ingrédient utilisés dans le format JSON d'import.
 * Les catégories sont un modèle côté Prisma (IngredientCategory), mais le
 * format d'import utilise des codes stables pour rester portable (un import
 * peut précéder la création des catégories en base).
 */
export const INGREDIENT_CATEGORY_CODES = [
  "MEAT",
  "FISH",
  "SEAFOOD",
  "VEGETABLE",
  "FRUIT",
  "DAIRY",
  "EGG",
  "CEREAL_STARCH",
  "LEGUME",
  "FAT_OIL",
  "BEVERAGE",
  "COMPOSITE_DISH",
  "SPICE_SAUCE",
  "ADDITIVE",
  "OTHER",
] as const;

export type IngredientCategoryCode = (typeof INGREDIENT_CATEGORY_CODES)[number];

export const ingredientLineSchema = z.object({
  ingredientCategory: z.enum(INGREDIENT_CATEGORY_CODES, {
    error: "Catégorie d'ingrédient invalide",
  }),
  name: requiredString(1, 120, "Le nom"),
  description: z.string().max(1000).nullish(),
  quantity: z.number().nonnegative().nullable(),
  unit: z.enum(UNITS, { error: "Unité invalide" }).nullable(),
  position: z
    .number({ error: "La position doit être un nombre" })
    .int("La position doit être un entier")
    .nonnegative("La position ne peut pas être négative"),
  allergen: z.array(z.string().min(1)).default([]),
});

export type IngredientLineInput = z.infer<typeof ingredientLineSchema>;

export const importIngredientsSchema = z.object({
  recipeId: z.cuid("Identifiant de recette invalide"),
  ingredients: z
    .array(ingredientLineSchema)
    .min(1, "Au moins un ingrédient requis"),
});

export type ImportIngredientsInput = z.infer<typeof importIngredientsSchema>;

/** Alias sémantique pour les templates JSON (même structure). */
export type BulkImportIngredientsInput = ImportIngredientsInput;

export type { Unit };
// ─────────────────────────────────────────────────────────────────────────────
// Superadmin — upsert bulk des IngredientCategory (form + JSON)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Version "upsert" du schéma catégorie :
 * - `id` optionnel : présent = update, absent = create/upsert par name
 * - `displayOrder` optionnel : s'il est absent, la valeur existante est
 *   préservée lors d'un update (utile pour les patches JSON partiels)
 */
export const ingredientCategoryUpsertSchema = z.object({
  id: z.cuid("Identifiant de catégorie invalide").optional(),
  name: requiredString(1, 80, "Le nom de la catégorie"),
  description: optionalString(500, "La description"),
  displayOrder: z
    .number({ error: "L'ordre doit être un nombre" })
    .int("L'ordre doit être un entier")
    .min(0, "L'ordre ne peut pas être négatif")
    .optional(),
});

export type IngredientCategoryUpsertInput = z.infer<
  typeof ingredientCategoryUpsertSchema
>;

export const bulkIngredientCategoriesSchema = z
  .array(ingredientCategoryUpsertSchema)
  .min(1, "Au moins une catégorie requise");

export type BulkIngredientCategoriesInput = z.infer<
  typeof bulkIngredientCategoriesSchema
>;
// ─────────────────────────────────────────────────────────────────────────────
// Superadmin — upsert bulk des Allergen (form + JSON)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Version "upsert" du schéma allergène :
 * - `id` optionnel : présent = update, absent = create/upsert par name
 * - `displayOrder` optionnel : s'il est absent, la valeur existante est
 *   préservée lors d'un update
 */
export const allergenUpsertSchema = z.object({
  id: z.cuid("Identifiant d'allergène invalide").optional(),
  name: requiredString(1, 120, "Le nom de l'allergène"),
  description: optionalString(500, "La description"),
  displayOrder: z
    .number({ error: "L'ordre doit être un nombre" })
    .int("L'ordre doit être un entier")
    .min(0, "L'ordre ne peut pas être négatif")
    .optional(),
});

export type AllergenUpsertInput = z.infer<typeof allergenUpsertSchema>;

export const bulkAllergensSchema = z
  .array(allergenUpsertSchema)
  .min(1, "Au moins un allergène requis");

export type BulkAllergensInput = z.infer<typeof bulkAllergensSchema>;
export const ingredientUpsertSchema = z.object({
  id: z.cuid("Identifiant d'ingrédient invalide").optional(),
  name: requiredString(1, 120, "Le nom"),
  description: optionalString(1000, "La description"),
  imageUrl: z.url("L'URL de l'image est invalide").nullish(),
  defaultUnit: z.enum(UNITS, { error: "Unité par défaut invalide" }).nullish(),
  unitPrice: z
    .number({ error: "Le prix unitaire doit être un nombre" })
    .min(0, "Le prix unitaire ne peut pas être négatif")
    .max(1_000_000, "Le prix unitaire est trop élevé"),
  displayOrder: z
    .number({ error: "L'ordre doit être un nombre" })
    .int("L'ordre doit être un entier")
    .min(0, "L'ordre ne peut pas être négatif")
    .optional(),
  allergenIds: z
    .array(z.cuid("Identifiant d'allergène invalide"))
    .max(14, "Un ingrédient ne peut pas avoir plus de 14 allergènes")
    .default([]),
  categoryIds: z
    .array(z.cuid("Identifiant de catégorie invalide"))
    .max(15, "Un ingrédient ne peut pas avoir plus de 15 catégories")
    .default([]),
});

export type IngredientUpsertInput = z.infer<typeof ingredientUpsertSchema>;

export const bulkIngredientsSchema = z
  .array(ingredientUpsertSchema)
  .min(1, "Au moins un ingrédient requis");

export type BulkIngredientsInput = z.infer<typeof bulkIngredientsSchema>;
