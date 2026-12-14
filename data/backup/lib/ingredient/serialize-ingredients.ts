/*
path :           lib/ingredient/serialize-ingredients.ts
tag :            ["ingredient", "serialize", "json", "export"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Sérialise une liste d'Ingredient (Prisma) en JSON compatible
                 avec bulkImportIngredientsSchema. Convertit les saveIngredients
                 JsonB en tableau de lignes typées. Ne lève jamais : null → [].
flow:            serializeIngredientsToImportJson(ingredients) → map → parse
                 saveIngredients → JSON.stringify.
ecosystem:       Ingredient = [ ...voir lib/validations/ingredient.ts... ]
relatedFiles:    ["@/lib/validations/ingredient.ts"]
imports:         ["@/lib/validations/ingredient"]
exports:         ["serializeIngredientsToImportJson", "SerializableIngredient"]
useBy:           ["@/app/(app)/business/reciepe/ingredients/page.tsx"]

userStories:     ["*en tant que développeur je veux copier le JSON des ingrédients"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import type {
  IngredientLineInput,
  BulkImportIngredientsInput,
} from "@/lib/validations/ingredient";

export type SerializableIngredient = IngredientLineInput;

type PrismaIngredientLike = {
  id: string;
  saveIngredients: unknown;
};

function parseLines(value: unknown): IngredientLineInput[] {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value as IngredientLineInput[];
  }
  return [];
}

export function serializeIngredientsToImportJson(
  ingredients: PrismaIngredientLike[],
): string {
  const payload: BulkImportIngredientsInput = {
    items: ingredients.flatMap((ing) => parseLines(ing.saveIngredients)),
  };
  return JSON.stringify(payload, null, 2);
}