/*
path :           lib/validations/ingredient.ts
tag :            ["ingredient", "validation", "zod", "recipe-ingredient"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Schémas Zod pour RecipeIngredient. Aligné sur le schema.prisma
                 réel. Fournit les noms attendus par app/actions/ingredient/**
                 (bulkImportIngredientsSchema, BulkImportIngredientsInput) ET
                 par mes pages (importIngredientsSchema, ImportIngredientsInput).
                 Pas de .default() pour compatibilité zodResolver ↔ useForm.

flow:            Import enums depuis recipe → ingredientLineSchema →
                 createIngredientSchema → updateIngredientSchema →
                 importIngredientsSchema (+ alias bulk) → types inférés.

ecosystem:       Ingredient = [
                   "@/app/(app)/business/reciepe/ingredients/[id]/edit/page.tsx",
                   "@/app/(app)/business/reciepe/ingredients/actions.ts",
                   "@/app/(app)/business/reciepe/ingredients/new/page.tsx",
                   "@/app/(app)/business/reciepe/ingredients/page.tsx",
                   "@/app/(app)/business/reciepe/ingredients/trash/page.tsx",
                   "@/app/actions/ingredient/bulkImportIngredients.ts",
                   "@/app/actions/ingredient/createIngredient.ts",
                   "@/app/actions/ingredient/hardDeleteIngredient.ts",
                   "@/app/actions/ingredient/restoreIngredient.ts",
                   "@/app/actions/ingredient/softDeleteIngredient.ts",
                   "@/app/actions/ingredient/updateIngredient.ts",
                   "@/components/ingredient/DeleteIngredientButton.tsx",
                   "@/components/ingredient/HardDeleteIngredientButton.tsx",
                   "@/components/ingredient/IngredientCard.tsx",
                   "@/components/ingredient/IngredientForm.tsx",
                   "@/components/ingredient/IngredientImportExport.tsx",
                   "@/components/ingredient/RestoreIngredientButton.tsx",
                   "@/lib/ingredient/serialize-ingredients.ts",
                   "@/lib/json-templates/ingredient.ts",
                   "@/lib/validations/ingredient.ts",
                 ]
relatedFiles:    ["@/lib/validations/recipe",
                  "@/app/actions/ingredient/createIngredient.ts",
                  "@/app/actions/ingredient/bulkImportIngredients.ts",
                  "@/lib/json-templates/ingredient.ts"]
imports:         ["zod", "@/lib/validations/recipe"]
exports:         ["ingredientLineSchema",
                  "createIngredientSchema",
                  "updateIngredientSchema",
                  "importIngredientsSchema",
                  "bulkImportIngredientsSchema",
                  "IngredientLineInput",
                  "CreateIngredientInput",
                  "UpdateIngredientInput",
                  "ImportIngredientsInput",
                  "BulkImportIngredientsInput"]
useBy:           ["@/app/(app)/business/reciepe/ingredients/actions.ts",
                  "@/app/actions/ingredient/createIngredient.ts",
                  "@/app/actions/ingredient/bulkImportIngredients.ts",
                  "@/app/actions/ingredient/updateIngredient.ts",
                  "@/components/ingredient/IngredientForm.tsx",
                  "@/lib/ingredient/serialize-ingredients.ts",
                  "@/lib/json-templates/ingredient.ts"]

userStories:     ["*en tant que développeur je veux valider les lignes d'ingrédients d'une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { z } from "zod";
import { allergenEnum, ingredientCategoryEnum } from "@/lib/validations/recipe";

export const ingredientLineSchema = z.object({
  ingredientCategory: ingredientCategoryEnum,
  name: z.string().trim().min(1, "Nom requis").max(120),
  description: z.string().trim().max(500).nullable(),
  quantity: z.number().nonnegative().nullable(),
  unit: z.string().trim().max(30).nullable(),
  position: z.number().int().nonnegative(),
  allergen: z.array(allergenEnum),
});

export const createIngredientSchema = ingredientLineSchema.extend({
  recipeId: z.string().cuid(),
});

export const updateIngredientSchema = ingredientLineSchema.extend({
  id: z.string().cuid(),
  recipeId: z.string().cuid(),
});

export const importIngredientsSchema = z.object({
  recipeId: z.string().cuid(),
  ingredients: z.array(ingredientLineSchema),
});

export const bulkImportIngredientsSchema = importIngredientsSchema;

export type IngredientLineInput = z.infer<typeof ingredientLineSchema>;
export type CreateIngredientInput = z.infer<typeof createIngredientSchema>;
export type UpdateIngredientInput = z.infer<typeof updateIngredientSchema>;
export type ImportIngredientsInput = z.infer<typeof importIngredientsSchema>;
export type BulkImportIngredientsInput = ImportIngredientsInput;