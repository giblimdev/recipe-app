/*
path :           lib/recipe/json-export.ts
tag :            ["recipe", "json", "export", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Export d'une ou plusieurs recettes au format JSON officiel.
                 Réutilise RecipeJsonRow (défini dans types.ts).

userStories :    ["*en tant qu'utilisateur je veux exporter mes recettes en JSON"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true  
*/

import type { RecipeJsonRow, RecipeRow } from "@/lib/recipe/types";

export function exportRecipeToJson(recipe: RecipeRow): RecipeJsonRow {
  return {
    id: recipe.recipeid,
    title: recipe.title,
    slug: recipe.slug,
    description: recipe.description,
    category: recipe.category,
    cuisine: recipe.cuisine,
    difficulty: recipe.difficulty,
    status: recipe.status,
    RecipeCategories: recipe.RecipeCategories,
    servings: recipe.servings,
    yieldQuantity:
      recipe.yieldQuantity === null ? null : Number(recipe.yieldQuantity),
    yieldUnit: recipe.yieldUnit,
    prepMinutes: recipe.prepMinutes,
    cookMinutes: recipe.cookMinutes,
    ingredients: recipe.ingredients.map((line) => ({
      name: line.name,
      description: line.description,
      ingredientId: line.ingredientId,
      quantity: line.quantity === null ? null : Number(line.quantity),
      unit: line.unit,
    })),
    steps: recipe.steps.map((s) => ({
      instruction: s.instruction,
      durationMin: s.durationMin,
    })),
  };
}

export function exportRecipesToJson(recipes: RecipeRow[]): RecipeJsonRow[] {
  return recipes.map(exportRecipeToJson);
}