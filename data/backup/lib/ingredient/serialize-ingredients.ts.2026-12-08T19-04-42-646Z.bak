/*
path :           lib/ingredient/serialize-ingredients.ts
tag :            ["ingredient", "serialize", "json", "export", "import"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Sérialise des RecipeIngredient (Prisma) en JSON compatible avec
                 importIngredientsSchema. Convertit les null en null explicite
                 (Zod accepte nullable). Fournit aussi parseIngredientsJson.
                 Ne lève jamais côté export.

flow:            serializeIngredientsToImportJson(recipeId, ingredients) →
                 map → IngredientLineInput[] → { recipeId, ingredients } →
                 JSON.stringify
                 parseIngredientsJson(raw) → JSON.parse → importIngredientsSchema.parse

ecosystem:       Ingredient = [
                   "@/app/(app)/business/reciepe/ingredients/[id]/edit/page.tsx",
                   "@/app/(app)/business/reciepe/ingredients/actions.ts",
                   "@/app/(app)/business/reciepe/ingredients/new/page.tsx",
                   "@/app/(app)/business/reciepe/ingredients/page.tsx",
                   "@/app/(app)/business/reciepe/ingredients/trash/page.tsx",
                   "@/components/ingredient/DeleteIngredientButton.tsx",
                   "@/components/ingredient/HardDeleteIngredientButton.tsx",
                   "@/components/ingredient/IngredientCard.tsx",
                   "@/components/ingredient/IngredientForm.tsx",
                   "@/components/ingredient/IngredientImportExport.tsx",
                   "@/components/ingredient/RestoreIngredientButton.tsx",
                   "@/lib/ingredient/serialize-ingredients.ts",
                   "@/lib/validations/ingredient.ts",
                 ]
relatedFiles:    ["@/lib/validations/ingredient",
                  "@/app/(app)/business/reciepe/ingredients/page.tsx"]
imports:         ["@/lib/validations/ingredient"]
exports:         ["serializeIngredientsToImportJson",
                  "parseIngredientsJson"]
useBy:           ["@/app/(app)/business/reciepe/ingredients/page.tsx",
                  "@/components/ingredient/IngredientImportExport.tsx"]

userStories:     ["*en tant que développeur je veux exporter/importer les ingrédients d'une recette en JSON"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import {
  importIngredientsSchema,
  type IngredientLineInput,
  type ImportIngredientsInput,
} from "@/lib/validations/ingredient";

type RecipeIngredientRow = {
  ingredientCategory: string;
  name: string;
  description: string | null;
  quantity: number | null;
  unit: string | null;
  position: number;
  allergen: string[];
};

export function serializeIngredientsToImportJson(
  recipeId: string,
  ingredients: RecipeIngredientRow[],
): string {
  const payload: ImportIngredientsInput = {
    recipeId,
    ingredients: ingredients.map<IngredientLineInput>((ing) => ({
      ingredientCategory:
        ing.ingredientCategory as IngredientLineInput["ingredientCategory"],
      name: ing.name,
      description: ing.description,
      quantity: ing.quantity,
      unit: ing.unit,
      position: ing.position,
      allergen: ing.allergen as IngredientLineInput["allergen"],
    })),
  };

  return JSON.stringify(payload, null, 2);
}

export function parseIngredientsJson(raw: string): ImportIngredientsInput {
  const json = JSON.parse(raw) as unknown;
  return importIngredientsSchema.parse(json);
}