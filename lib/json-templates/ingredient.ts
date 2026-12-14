/*
path :           lib/json-templates/ingredient.ts
tag :            ["ingredient", "json-template", "export", "import"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Modèle JSON vide pour l'import bulk d'ingrédients d'une recette.
                 Fournit un objet BulkImportIngredientsInput prêt à copier.
                 Aligné sur le schéma réel (colonnes, pas de JSON opaque).

flow:            export const ingredientJsonTemplate: BulkImportIngredientsInput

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
relatedFiles:    ["@/lib/validations/ingredient.ts"]
imports:         ["@/lib/validations/ingredient"]
exports:         ["ingredientJsonTemplate"]
useBy:           ["@/components/ingredient/IngredientImportExport.tsx"]

userStories:     ["*en tant que développeur je veux un modèle JSON d'ingrédient"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import type { BulkImportIngredientsInput } from "@/lib/validations/ingredient";

export const ingredientJsonTemplate: BulkImportIngredientsInput = {
  recipeId: "cm0000000000000000000000",
  ingredients: [
    {
      ingredientCategory: "OTHER",
      name: "Ingrédient",
      description: null,
      quantity: null,
      unit: null,
      position: 0,
      allergen: [],
    },
  ],
};
