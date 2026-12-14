/*
path :           lib/validations/recipe.ts
tag :            ["recipe", "validation", "zod", "allergen", "ingredient"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Schémas Zod et types inférés pour le domaine Recipe. Aligné sur
                 le schema.prisma réel (colonnes, pas de JSON). Fournit les noms
                 attendus par app/actions/recipe/** (bulkImportRecipesSchema,
                 BulkImportRecipesInput) ET par mes pages (importRecipesSchema,
                 ImportRecipesInput). Pas de .default() : les valeurs par défaut
                 sont gérées dans les formulaires (defaultValues) pour éviter
                 l'incompatibilité zodResolver ↔ useForm.

flow:            Enums → schémas ligne → recipeContentSchema → createRecipeSchema
                 (ajoute workspaceId/teamId) → updateRecipeSchema → schémas
                 d'import (alias bulkImport) → types inférés.

ecosystem:       Recipe = [
                   "@/app/(app)/business/reciepe/[id]/edit/page.tsx",
                   "@/app/(app)/business/reciepe/[id]/page.tsx",
                   "@/app/(app)/business/reciepe/actions.ts",
                   "@/app/(app)/business/reciepe/new/page.tsx",
                   "@/app/(app)/business/reciepe/page.tsx",
                   "@/app/(app)/business/reciepe/trash/page.tsx",
                   "@/app/actions/recipe/bulkImportRecipes.ts",
                   "@/app/actions/recipe/createRecipe.ts",
                   "@/app/actions/recipe/hardDeleteRecipe.ts",
                   "@/app/actions/recipe/reorderRecipes.ts",
                   "@/app/actions/recipe/restoreRecipe.ts",
                   "@/app/actions/recipe/softDeleteRecipe.ts",
                   "@/app/actions/recipe/updateRecipe.ts",
                   "@/components/recipe/DeleteRecipeButton.tsx",
                   "@/components/recipe/HardDeleteRecipeButton.tsx",
                   "@/components/recipe/RecipeCard.tsx",
                   "@/components/recipe/RecipeForm.tsx",
                   "@/components/recipe/RecipeImportExport.tsx",
                   "@/components/recipe/RestoreRecipeButton.tsx",
                   "@/lib/json-templates/recipe.ts",
                   "@/lib/recipe/serialize-recipes.ts",
                   "@/lib/validations/recipe.ts",
                 ]
relatedFiles:    ["@/lib/db",
                  "@/app/actions/recipe/createRecipe.ts",
                  "@/app/actions/recipe/bulkImportRecipes.ts",
                  "@/lib/json-templates/recipe.ts"]
imports:         ["zod"]
exports:         ["allergenEnum",
                  "ingredientCategoryEnum",
                  "recipeStatusEnum",
                  "recipeDifficultyEnum",
                  "recipeIngredientSchema",
                  "recipeStepSchema",
                  "recipeContentSchema",
                  "createRecipeSchema",
                  "updateRecipeSchema",
                  "importRecipesSchema",
                  "bulkImportRecipesSchema",
                  "RecipeContentInput",
                  "RecipeIngredientInput",
                  "RecipeStepInput",
                  "CreateRecipeInput",
                  "UpdateRecipeInput",
                  "ImportRecipesInput",
                  "BulkImportRecipesInput"]
useBy:           ["@/app/(app)/business/reciepe/actions.ts",
                  "@/app/actions/recipe/createRecipe.ts",
                  "@/app/actions/recipe/bulkImportRecipes.ts",
                  "@/app/actions/recipe/updateRecipe.ts",
                  "@/components/recipe/RecipeForm.tsx",
                  "@/lib/json-templates/recipe.ts",
                  "@/lib/recipe/serialize-recipes.ts"]

userStories:     ["*en tant que développeur je veux des schémas Zod fiables pour les recettes"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { z } from "zod";

export const allergenEnum = z.enum([
  "CEREALS_GLUTEN",
  "CRUSTACEANS",
  "EGGS",
  "FISH",
  "PEANUTS",
  "SOYBEANS",
  "MILK",
  "NUTS",
  "CELERY",
  "MUSTARD",
  "SESAME",
  "SULPHITES",
  "LUPIN",
  "MOLLUSCS",
]);

export const ingredientCategoryEnum = z.enum([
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
]);

export const recipeStatusEnum = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);
export const recipeDifficultyEnum = z.enum(["EASY", "MEDIUM", "HARD"]);

export const recipeIngredientSchema = z.object({
  ingredientCategory: ingredientCategoryEnum,
  name: z.string().trim().min(1, "Nom requis").max(120),
  description: z.string().trim().max(500).nullable(),
  quantity: z.number().nonnegative().nullable(),
  unit: z.string().trim().max(30).nullable(),
  position: z.number().int().nonnegative(),
  allergen: z.array(allergenEnum),
});

export const recipeStepSchema = z.object({
  position: z.number().int().positive(),
  instruction: z.string().trim().min(1, "Instruction requise").max(2000),
  durationMin: z.number().int().nonnegative().nullable(),
});

export const recipeContentSchema = z.object({
  title: z.string().trim().min(1, "Titre requis").max(160),
  slug: z
    .string()
    .trim()
    .min(1, "Slug requis")
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug invalide (kebab-case)"),
  description: z.string().trim().max(2000).nullable(),
  category: z.string().trim().min(1).max(60),
  cuisine: z.string().trim().min(1).max(60),
  difficulty: recipeDifficultyEnum,
  language: z.string().trim().min(2).max(8),
  status: recipeStatusEnum,
  prepMinutes: z.number().int().nonnegative().nullable(),
  cookMinutes: z.number().int().nonnegative().nullable(),
  servings: z.number().int().positive().nullable(),
  displayOrder: z.number().int().nonnegative(),
  allergen: z.array(allergenEnum),
  ingredients: z.array(recipeIngredientSchema),
  steps: z.array(recipeStepSchema),
});

export const createRecipeSchema = recipeContentSchema.extend({
  workspaceId: z.string().cuid().nullable(),
  teamId: z.string().cuid().nullable(),
});

export const updateRecipeSchema = recipeContentSchema.extend({
  id: z.string().cuid(),
  workspaceId: z.string().cuid().nullable(),
  teamId: z.string().cuid().nullable(),
});

export const importRecipesSchema = z.object({
  recipes: z.array(createRecipeSchema),
});

export const bulkImportRecipesSchema = importRecipesSchema;

export type RecipeIngredientInput = z.infer<typeof recipeIngredientSchema>;
export type RecipeStepInput = z.infer<typeof recipeStepSchema>;
export type RecipeContentInput = z.infer<typeof recipeContentSchema>;
export type CreateRecipeInput = z.infer<typeof createRecipeSchema>;
export type UpdateRecipeInput = z.infer<typeof updateRecipeSchema>;
export type ImportRecipesInput = z.infer<typeof importRecipesSchema>;
export type BulkImportRecipesInput = ImportRecipesInput;