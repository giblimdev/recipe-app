/*
path :           app/(app)/business/reciepe/page.tsx
tag :            ["recipe", "page", "list", "crud", "reciepe"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Liste des recettes actives (deletedAt = null). Affiche
                 RecipeCard par recette, actions éditer/supprimer. Liens
                 Nouveau et Corbeille. Bloc export JSON.
                 Rendu dynamique via await connection() dans un composant
                 enfant enveloppé de <Suspense> (cacheComponents: true).
flow:            RecipesPage → <Suspense> → RecipesList
                 (await connection() → prisma.saveReciepes.findMany →
                 RecipeCard[] → DeleteRecipeButton → export JSON).
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/lib/db", "@/components/recipe/RecipeCard.tsx",
                  "@/components/recipe/DeleteRecipeButton.tsx",
                  "@/lib/recipe/serialize-recipes.ts"]
imports:         ["react", "next/server", "next/link", "@/lib/db",
                  "@/components/ui/button", "@/components/ui/card",
                  "@/components/recipe/RecipeCard",
                  "@/components/recipe/DeleteRecipeButton",
                  "@/lib/recipe/serialize-recipes"]
exports:         ["default RecipesPage"]
useBy:           []

userStories:     ["*en tant que je veux lister les recettes"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { RecipeCard } from "@/components/recipe/RecipeCard";
import { DeleteRecipeButton } from "@/components/recipe/DeleteRecipeButton";
import { serializeRecipesToImportJson } from "@/lib/recipe/serialize-recipes";

async function RecipesList() {
  await connection();

  const recipes = await prisma.saveReciepes.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    select: { id: true, saveReciepes: true, createdAt: true },
  });

  const jsonExport = serializeRecipesToImportJson(recipes);

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Recettes
          </h1>
          <p className="text-sm text-muted-foreground">
            {recipes.length} recette{recipes.length > 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/business/reciepe/new"
            className={buttonVariants({ size: "sm" })}
          >
            Nouvelle recette
          </Link>
          <Link
            href="/business/reciepe/trash"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Corbeille
          </Link>
        </div>
      </header>

      {recipes.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Aucune recette</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Créez votre première recette pour commencer.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {recipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              id={recipe.id}
              saveReciepes={recipe.saveReciepes}
              actions={<DeleteRecipeButton id={recipe.id} />}
            />
          ))}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Export JSON</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="overflow-x-auto rounded-lg border border-border/60 bg-muted/50 p-3 font-mono text-xs">
            <code>{jsonExport}</code>
          </pre>
        </CardContent>
      </Card>
    </>
  );
}

export default function RecipesPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement des recettes…
          </div>
        }
      >
        <RecipesList />
      </Suspense>
    </main>
  );
}