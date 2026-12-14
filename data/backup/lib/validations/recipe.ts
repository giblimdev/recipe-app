/*
path :           lib/validations/recipe.ts
tag :            ["recipe", "reciepe", "validation", "zod"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Schémas Zod du domaine SaveReciepes (recettes). Le contenu
                 structuré est stocké en JsonB dans saveReciepes.
flow:            recipeContentSchema → createRecipeSchema →
                 updateRecipeSchema → bulkImportRecipesSchema.
ecosystem:       Recipe = [
                   "@/app/(app)/business/reciepe/[id]/edit/page.tsx",
                   "@/app/(app)/business/reciepe/[id]/page.tsx",
                   "@/app/(app)/business/reciepe/new/page.tsx",
                   "@/app/(app)/business/reciepe/page.tsx",
                   "@/app/(app)/business/reciepe/trash/page.tsx",
                   "@/app/actions/recipe/bulkImportRecipes.ts",
                   "@/app/actions/recipe/createRecipe.ts",
                   "@/app/actions/recipe/hardDeleteRecipe.ts",
                   "@/app/actions/recipe/restoreRecipe.ts",
                   "@/app/actions/recipe/softDeleteRecipe.ts",
                   "@/app/actions/recipe/updateRecipe.ts",
                   "@/components/recipe/DeleteRecipeButton.tsx",
                   "@/components/recipe/HardDeleteRecipeButton.tsx",
                   "@/components/recipe/RecipeCard.tsx",
                   "@/components/recipe/RecipeForm.tsx",
                   "@/components/recipe/RestoreRecipeButton.tsx",
                   "@/lib/json-templates/recipe.ts",
                   "@/lib/recipe/serialize-recipes.ts",
                   "@/lib/validations/recipe.ts",
                 ]
relatedFiles:    ["@/lib/db", "@/app/actions/recipe/createRecipe.ts"]
imports:         ["zod", "@/lib/validations/ingredient"]
exports:         ["recipeContentSchema", "createRecipeSchema",
                  "updateRecipeSchema", "bulkImportRecipesSchema",
                  "RecipeContentInput", "CreateRecipeInput",
                  "UpdateRecipeInput", "BulkImportRecipesInput"]
useBy:           ["@/app/actions/recipe/createRecipe.ts",
                  "@/app/actions/recipe/updateRecipe.ts",
                  "@/app/actions/recipe/bulkImportRecipes.ts",
                  "@/components/recipe/RecipeForm.tsx"]

userStories:     ["*en tant que je veux valider les recettes côté serveur"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { z } from "zod";
import { ingredientLineSchema } from "@/lib/validations/ingredient";

export const recipeContentSchema = z.object({
  title: z.string().trim().min(1, "Le titre est requis").max(200),
  description: z.string().trim().max(2000).optional().nullable(),
  steps: z.array(z.string().trim().min(1)).default([]),
  prepTimeMinutes: z.number().int().nonnegative().default(0),
  cookTimeMinutes: z.number().int().nonnegative().default(0),
  servings: z.number().int().positive().default(1),
  ingredients: z.array(ingredientLineSchema).default([]),
});

export const createRecipeSchema = z.object({
  saveReciepes: recipeContentSchema,
  workspaceId: z.string().cuid().optional().nullable(),
});

export const updateRecipeSchema = createRecipeSchema.partial().extend({
  id: z.string().cuid("Identifiant invalide"),
});

export const bulkImportRecipesSchema = z.object({
  items: z.array(recipeContentSchema).min(1),
});

export type RecipeContentInput = z.infer<typeof recipeContentSchema>;
export type CreateRecipeInput = z.infer<typeof createRecipeSchema>;
export type UpdateRecipeInput = z.infer<typeof updateRecipeSchema>;
export type BulkImportRecipesInput = z.infer<typeof bulkImportRecipesSchema>;