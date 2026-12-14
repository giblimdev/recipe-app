/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-ingredients-linker.tsx
tag :            ["component", "recipe", "ingredients", "linker", "client", "standalone"]
projectId:       <UltimateBaseApp>
type :           component
generic:         false

role:            Panneau autonome de rattachement des ingrédients d'une
                 recette au référentiel Ingredient. Reçoit la liste
                 sérialisée (id, name, ingredientId) et rend une ligne
                 par ingrédient avec IngredientLinker. S'intègre sur
                 n'importe quelle page recette (détail ou édition) sans
                 dépendre de recipe-form.tsx.
flow:            RecipeIngredientsLinker({ ingredients }) →
                 ingredients.map → <IngredientLinker />.
ecosystem:       Recipe = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-linker.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-ingredients-linker.tsx",
                 ]
relatedFiles:    []
imports:         ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-linker"]
exports:         ["RecipeIngredientsLinker", "RecipeIngredientLinkerRow"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/[rslug]/edit/page.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/[rslug]/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir tous les ingrédients de ma recette et les rattacher au référentiel"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import { IngredientLinker } from "./ingredient-linker";

export type RecipeIngredientLinkerRow = {
  id: string;
  name: string;
  ingredientId: string | null;
};

export function RecipeIngredientsLinker({
  ingredients,
}: {
  ingredients: RecipeIngredientLinkerRow[];
}) {
  if (ingredients.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Aucun ingrédient dans cette recette.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {ingredients.map((ing) => (
        <div key={ing.id} className="rounded-md border bg-card p-3">
          <IngredientLinker
            recipeIngredientId={ing.id}
            currentName={ing.name}
            currentIngredientId={ing.ingredientId}
          />
        </div>
      ))}
    </div>
  );
}