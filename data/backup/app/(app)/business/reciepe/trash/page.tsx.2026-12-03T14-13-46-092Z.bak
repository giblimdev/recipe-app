/*
path :           app/(app)/business/reciepe/trash/page.tsx
tag :            ["recipe", "page", "trash", "crud"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Corbeille des recettes (deletedAt != null). Actions :
                 restaurer, supprimer définitivement.
                 Rendu dynamique via await connection() dans un composant
                 enfant enveloppé de <Suspense> (cacheComponents: true).
flow:            TrashRecipesPage → <Suspense> → TrashRecipesList
                 (await connection() → prisma.saveReciepes.findMany where
                 deletedAt != null → RecipeCard + Restore/HardDelete).
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/lib/db", "@/components/recipe/RecipeCard.tsx",
                  "@/components/recipe/RestoreRecipeButton.tsx",
                  "@/components/recipe/HardDeleteRecipeButton.tsx"]
imports:         ["react", "next/server", "@/lib/db",
                  "@/components/ui/card",
                  "@/components/recipe/RecipeCard",
                  "@/components/recipe/RestoreRecipeButton",
                  "@/components/recipe/HardDeleteRecipeButton"]
exports:         ["default TrashRecipesPage"]
useBy:           []

userStories:     ["*en tant que je veux consulter la corbeille des recettes"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { RecipeCard } from "@/components/recipe/RecipeCard";
import { RestoreRecipeButton } from "@/components/recipe/RestoreRecipeButton";
import { HardDeleteRecipeButton } from "@/components/recipe/HardDeleteRecipeButton";

async function TrashRecipesList() {
  await connection();

  const recipes = await prisma.saveReciepes.findMany({
    where: { deletedAt: { not: null } },
    orderBy: { deletedAt: "desc" },
    select: { id: true, saveReciepes: true },
  });

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Corbeille — Recettes
      </h1>

      {recipes.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Corbeille vide</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Aucune recette supprimée.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {recipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              id={recipe.id}
              saveReciepes={recipe.saveReciepes}
              actions={
                <div className="flex gap-1.5">
                  <RestoreRecipeButton id={recipe.id} />
                  <HardDeleteRecipeButton id={recipe.id} />
                </div>
              }
            />
          ))}
        </div>
      )}
    </>
  );
}

export default function TrashRecipesPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement de la corbeille…
          </div>
        }
      >
        <TrashRecipesList />
      </Suspense>
    </main>
  );
}