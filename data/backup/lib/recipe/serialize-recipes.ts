/*
path :           lib/recipe/serialize-recipes.ts
tag :            ["recipe", "serialize", "json", "export"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Sérialise une liste de SaveReciepes (Prisma) en JSON
                 compatible avec bulkImportRecipesSchema. Ne lève jamais :
                 les saveReciepes null / non-objet sont ignorés.
flow:            serializeRecipesToImportJson(recipes) → map → parse →
                 JSON.stringify.
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/lib/validations/recipe.ts"]
imports:         ["@/lib/validations/recipe"]
exports:         ["serializeRecipesToImportJson", "SerializableRecipe"]
useBy:           ["@/app/(app)/business/reciepe/page.tsx"]

userStories:     ["*en tant que développeur je veux copier le JSON des recettes"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import type {
  RecipeContentInput,
  BulkImportRecipesInput,
} from "@/lib/validations/recipe";

export type SerializableRecipe = RecipeContentInput;

type PrismaRecipeLike = {
  id: string;
  saveReciepes: unknown;
};

function parseContent(value: unknown): RecipeContentInput | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as RecipeContentInput;
}

export function serializeRecipesToImportJson(
  recipes: PrismaRecipeLike[],
): string {
  const items = recipes
    .map((r) => parseContent(r.saveReciepes))
    .filter((v): v is RecipeContentInput => v !== null);

  const payload: BulkImportRecipesInput = { items };
  return JSON.stringify(payload, null, 2);
}