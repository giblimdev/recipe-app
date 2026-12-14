/*
path :           app/(app)/business/reciepe/new/page.tsx
tag :            ["recipe", "page", "create", "crud"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page de création d'une recette. Rend RecipeForm mode create.
                 Rendu dynamique via <Suspense> : connection() est appelé
                 dans un composant enfant (cacheComponents: true).
flow:            NewRecipePage → <Suspense> → NewRecipeContent
                 (await connection() → header → RecipeForm mode create).
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/components/recipe/RecipeForm.tsx"]
imports:         ["react", "next/server", "@/components/recipe/RecipeForm"]
exports:         ["default NewRecipePage"]
useBy:           []

userStories:     ["*en tant que je veux créer une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { RecipeForm } from "@/components/recipe/RecipeForm";

async function NewRecipeContent() {
  await connection();

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Nouvelle recette
      </h1>
      <RecipeForm mode="create" />
    </>
  );
}

export default function NewRecipePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement du formulaire…
          </div>
        }
      >
        <NewRecipeContent />
      </Suspense>
    </main>
  );
}