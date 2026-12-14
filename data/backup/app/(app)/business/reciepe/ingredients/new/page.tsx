/*
path :           app/(app)/business/reciepe/ingredients/new/page.tsx
tag :            ["ingredient", "page", "create", "crud"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page de création d'un Ingredient. Rend IngredientForm en
                 mode "create".
flow:            Server Component → header → IngredientForm mode create.
ecosystem:       Ingredient = [ ...voir lib/validations/ingredient.ts... ]
relatedFiles:    ["@/components/ingredient/IngredientForm.tsx"]
imports:         ["@/components/ingredient/IngredientForm"]
exports:         ["default NewIngredientPage"]
useBy:           []

userStories:     ["*en tant que je veux créer un ingrédient"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { IngredientForm } from "@/components/ingredient/IngredientForm";

export default function NewIngredientPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Nouvel ingrédient
      </h1>
      <IngredientForm mode="create" />
    </main>
  );
}