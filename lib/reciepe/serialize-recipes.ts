/*
path :           lib/recipe/serialize-recipes.ts
tag :            ["recipe", "serialize", "json", "export", "import"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Sérialise des Recipe (Prisma, relations ingredients/steps
                 incluses) en JSON compatible avec importRecipesSchema.
                 Produit workspaceId et teamId (requis par recipeLineSchema
                 utilisé dans l'import). Ne lève jamais côté export. Fournit
                 aussi parseRecipesJson.
                 IMPORTANT : mappe vers RecipeLineInput (format BULK import),
                 PAS vers CreateRecipeInput (format FORMULAIRE) — les deux
                 structures diffèrent : position vs displayOrder,
                 ingredientCategory vs ingredientId, allergen top-level vs
                 par-ligne.

flow:            serializeRecipesToImportJson(recipes) → map →
                 RecipeLineInput[] → { recipes } → JSON.stringify
                 parseRecipesJson(raw) → JSON.parse → importRecipesSchema.parse

ecosystem:       Recipe = [
                   "@/lib/recipe/serialize-recipes.ts",
                   "@/lib/validations/recipe.ts",
                   "@/lib/validations/ingredient.ts",
                   "@/lib/json-templates/recipe.ts",
                 ]
relatedFiles:    ["@/lib/validations/recipe.ts",
                  "@/lib/validations/ingredient.ts",
                  "@/app/(app)/business/reciepe/page.tsx",
                  "@/components/recipe/RecipeImportExport.tsx"]
imports:         ["@/lib/validations/recipe",
                  "@/lib/validations/ingredient"]
exports:         ["serializeRecipesToImportJson", "parseRecipesJson"]
useBy:           ["@/app/(app)/business/reciepe/page.tsx",
                  "@/components/recipe/RecipeImportExport.tsx"]

userStories:     ["*en tant que développeur je veux exporter/importer les recettes en JSON"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import {
  importRecipesSchema,
  type RecipeLineInput,
  type RecipeStepLineInput,
  type ImportRecipesInput,
} from "@/lib/validations/recipe";
import type { IngredientLineInput } from "@/lib/validations/ingredient";

type RecipeRowWithRelations = {
  id: string;
  workspaceId: string | null;
  teamId: string | null;
  displayOrder: number;
  category: string;
  cuisine: string;
  difficulty: string;
  language: string;
  title: string;
  slug: string;
  description: string | null;
  status: string;
  prepMinutes: number | null;
  cookMinutes: number | null;
  servings: number | null;
  allergen: string[];
  ingredients: Array<{
    ingredientCategory: string;
    name: string;
    description: string | null;
    quantity: number | null;
    unit: string | null;
    position: number;
    allergen: string[];
  }>;
  steps: Array<{
    position: number;
    instruction: string;
    durationMin: number | null;
  }>;
};

export function serializeRecipesToImportJson(
  recipes: RecipeRowWithRelations[],
): string {
  const payload: ImportRecipesInput = {
    recipes: recipes.map<RecipeLineInput>((r) => ({
      workspaceId: r.workspaceId,
      teamId: r.teamId,
      title: r.title,
      slug: r.slug,
      description: r.description,
      category: r.category,
      cuisine: r.cuisine,
      difficulty: r.difficulty as RecipeLineInput["difficulty"],
      language: r.language,
      status: r.status as RecipeLineInput["status"],
      prepMinutes: r.prepMinutes,
      cookMinutes: r.cookMinutes,
      servings: r.servings,
      displayOrder: r.displayOrder,
      allergen: r.allergen,
      ingredients: r.ingredients.map<IngredientLineInput>((ing) => ({
        ingredientCategory:
          ing.ingredientCategory as IngredientLineInput["ingredientCategory"],
        name: ing.name,
        description: ing.description,
        quantity: ing.quantity,
        unit: ing.unit as IngredientLineInput["unit"],
        position: ing.position,
        allergen: ing.allergen,
      })),
      steps: r.steps.map<RecipeStepLineInput>((s) => ({
        position: s.position,
        instruction: s.instruction,
        durationMin: s.durationMin,
      })),
    })),
  };

  return JSON.stringify(payload, null, 2);
}

export function parseRecipesJson(raw: string): ImportRecipesInput {
  const json = JSON.parse(raw) as unknown;
  return importRecipesSchema.parse(json);
}
