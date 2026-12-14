/*
path :           app/(app)/business/reciepe/page.tsx
tag :            ["recipe", "page", "list", "crud", "import", "export"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Liste des recettes actives (deletedAt null) + panneau import/
                 export JSON. Lit prisma.recipe avec relations ingredients/steps.
                 Rendu dynamique via <Suspense> (cacheComponents: true).

flow:            RecipesPage → <Suspense> → RecipesList → connection() →
                 prisma.recipe.findMany({ where deletedAt null, include }) →
                 serializeRecipesToImportJson → RecipeCard[] + DeleteRecipeButton
                 + RecipeImportExport.

ecosystem:       Recipe = [
                   "@/app/(app)/business/reciepe/[id]/edit/page.tsx",
                   "@/app/(app)/business/reciepe/[id]/page.tsx",
                   "@/app/(app)/business/reciepe/actions.ts",
                   "@/app/(app)/business/reciepe/new/page.tsx",
                   "@/app/(app)/business/reciepe/page.tsx",
                   "@/app/(app)/business/reciepe/trash/page.tsx",
                   "@/components/recipe/DeleteRecipeButton.tsx",
                   "@/components/recipe/HardDeleteRecipeButton.tsx",
                   "@/components/recipe/RecipeCard.tsx",
                   "@/components/recipe/RecipeForm.tsx",
                   "@/components/recipe/RecipeImportExport.tsx",
                   "@/components/recipe/RestoreRecipeButton.tsx",
                   "@/lib/recipe/serialize-recipes.ts",
                   "@/lib/validations/recipe.ts",
                 ]
relatedFiles:    ["@/lib/db",
                  "@/components/recipe/RecipeCard",
                  "@/components/recipe/DeleteRecipeButton",
                  "@/components/recipe/RecipeImportExport",
                  "@/lib/recipe/serialize-recipes"]
imports:         ["react",
                  "next/server",
                  "next/link",
                  "@/lib/db",
                  "@/components/ui/button",
                  "@/components/ui/card",
                  "@/components/recipe/RecipeCard",
                  "@/components/recipe/DeleteRecipeButton",
                  "@/components/recipe/RecipeImportExport",
                  "@/lib/recipe/serialize-recipes"]
exports:         ["default RecipesPage"]
useBy:           []

userStories:     ["*en tant que je veux lister et importer/exporter les recettes"]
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
import { RecipeImportExport } from "@/components/recipe/RecipeImportExport";
import { serializeRecipesToImportJson } from "@/lib/reciepe/serialize-recipes";

async function RecipesList() {
  await connection();

  const recipes = await prisma.recipe.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    include: {
      ingredients: { orderBy: { position: "asc" } },
      steps: { orderBy: { position: "asc" } },
    },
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
            Créez votre première recette ou importez un JSON ci-dessous.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {recipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              id={recipe.id}
              title={recipe.title}
              slug={recipe.slug}
              description={recipe.description}
              status={recipe.status}
              difficulty={recipe.difficulty}
              prepMinutes={recipe.prepMinutes}
              cookMinutes={recipe.cookMinutes}
              servings={recipe.servings}
              actions={<DeleteRecipeButton id={recipe.id} />}
            />
          ))}
        </div>
      )}

      <RecipeImportExport exportJson={jsonExport} />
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
