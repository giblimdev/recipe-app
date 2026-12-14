/*
path :           lib/json-templates/recipe.ts
tag :            ["recipe", "json-template", "export", "import"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true 

role:            Modèle JSON vide pour l'import bulk de recettes. Fournit un
                 objet BulkImportRecipesInput prêt à être copié/téléchargé par
                 l'UI. Aligné sur le schéma réel (colonnes, pas de JSON opaque).

flow:            export const recipeJsonTemplate: BulkImportRecipesInput

ecosystem:       Recipe = [
                   "@/app/(app)/business/reciepe/[id]/edit/page.tsx",
                   "@/app/(app)/business/reciepe/[id]/page.tsx",
                   "@/app/(app)/business/reciepe/actions.ts",
                   "@/app/(app)/business/reciepe/new/page.tsx",
                   "@/app/(app)/business/reciepe/page.tsx",
                   "@/app/(app)/business/reciepe/trash/page.tsx",
                   "@/app/actions/recipe/bulkImportRecipes.ts",
                   "@/app/actions/recipe/createRecipe.ts",
                   "@/app/actions/recipe/hardDeleteRecipe.ts",
                   "@/app/actions/recipe/reorderRecipes.ts",
                   "@/app/actions/recipe/restoreRecipe.ts",
                   "@/app/actions/recipe/softDeleteRecipe.ts",
                   "@/app/actions/recipe/updateRecipe.ts",
                   "@/components/recipe/DeleteRecipeButton.tsx",
                   "@/components/recipe/HardDeleteRecipeButton.tsx",
                   "@/components/recipe/RecipeCard.tsx",
                   "@/components/recipe/RecipeForm.tsx",
                   "@/components/recipe/RecipeImportExport.tsx",
                   "@/components/recipe/RestoreRecipeButton.tsx",
                   "@/lib/json-templates/recipe.ts",
                   "@/lib/recipe/serialize-recipes.ts",
                   "@/lib/validations/recipe.ts",
                 ]
relatedFiles:    ["@/lib/validations/recipe.ts"]
imports:         ["@/lib/validations/recipe"]
exports:         ["recipeJsonTemplate"]
useBy:           ["@/components/recipe/RecipeImportExport.tsx"]

userStories:     ["*en tant que développeur je veux un modèle JSON de recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import type { BulkImportRecipesInput } from "@/lib/validations/recipe";

export const recipeJsonTemplate: BulkImportRecipesInput = {
  recipes: [
    {
      workspaceId: null,
      teamId: null,
      title: "Titre de la recette",
      slug: "titre-de-la-recette",
      description: null,
      category: "plat",
      cuisine: "française",
      difficulty: "EASY",
      language: "fr",
      status: "DRAFT",
      prepMinutes: null,
      cookMinutes: null,
      servings: null,
      displayOrder: 0,
      allergen: [],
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
      steps: [
        {
          position: 1,
          instruction: "Décrire l'étape",
          durationMin: null,
        },
      ],
    },
  ],
};
