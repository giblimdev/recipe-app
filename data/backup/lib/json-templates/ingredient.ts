/*
path :           lib/json-templates/ingredient.ts
tag :            ["ingredient", "json", "template", "import"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Modèle JSON d'import pour les ingrédients (exemple prêt à
                 copier). Aligné sur bulkImportIngredientsSchema.
flow:            Constante exportée INGREDIENT_IMPORT_TEMPLATE.
ecosystem:       Ingredient = [ ...voir lib/validations/ingredient.ts... ]
relatedFiles:    ["@/lib/validations/ingredient.ts",
                  "@/lib/ingredient/serialize-ingredients.ts"]
imports:         ["@/lib/validations/ingredient"]
exports:         ["INGREDIENT_IMPORT_TEMPLATE"]
useBy:           ["@/app/(app)/business/reciepe/ingredients/page.tsx"]

userStories:     ["*en tant que je veux un modèle JSON d'import d'ingrédients"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import type { BulkImportIngredientsInput } from "@/lib/validations/ingredient";

export const INGREDIENT_IMPORT_TEMPLATE: BulkImportIngredientsInput = {
  items: [
    {
      name: "Farine",
      category: "CEREAL",
      quantity: 500,
      unit: "G",
      note: null,
    },
    {
      name: "Beurre",
      category: "FAT",
      quantity: 250,
      unit: "G",
      note: "Doux",
    },
  ],
};