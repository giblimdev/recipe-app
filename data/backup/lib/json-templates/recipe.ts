/*
path :           lib/json-templates/recipe.ts
tag :            ["recipe", "json", "template", "import"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Modèle JSON d'import pour les recettes.
flow:            Constante RECIPE_IMPORT_TEMPLATE.
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/lib/validations/recipe.ts"]
imports:         ["@/lib/validations/recipe"]
exports:         ["RECIPE_IMPORT_TEMPLATE"]
useBy:           ["@/app/(app)/business/reciepe/page.tsx"]

userStories:     ["*en tant que je veux un modèle JSON d'import de recettes"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import type { BulkImportRecipesInput } from "@/lib/validations/recipe";

export const RECIPE_IMPORT_TEMPLATE: BulkImportRecipesInput = {
  items: [
    {
      title: "Crêpes",
      description: "Recette classique",
      steps: ["Mélanger les ingrédients", "Cuire 2 min par face"],
      prepTimeMinutes: 10,
      cookTimeMinutes: 15,
      servings: 4,
      ingredients: [
        { name: "Farine", category: "CEREAL", quantity: 250, unit: "G", note: null },
        { name: "Lait", category: "BEVERAGE", quantity: 500, unit: "ML", note: null },
      ],
    },
  ],
};