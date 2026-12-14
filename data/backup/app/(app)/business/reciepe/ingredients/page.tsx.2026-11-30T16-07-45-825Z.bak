/*
path :           app/(app)/business/reciepe/ingredients/page.tsx
tag :            ["ingredient", "page", "list", "crud", "reciepe"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Liste des ingrédients actifs (deletedAt = null). Affiche
                 chaque Ingredient (JsonB saveIngredients) en carte, avec
                 actions : éditer, soft delete. Bouton "Nouveau" et
                 "Corbeille". Bloc JSON exportable.
                 Rendu dynamique via await connection() dans un composant
                 enfant enveloppé de <Suspense> (cacheComponents: true).
flow:            IngredientsPage → <Suspense> → IngredientsList
                 (await connection() → prisma.ingredient.findMany →
                 IngredientCard[] → DeleteIngredientButton → export JSON).
ecosystem:       Ingredient = [ ...voir lib/validations/ingredient.ts... ]
relatedFiles:    ["@/lib/db", "@/components/ingredient/IngredientCard.tsx",
                  "@/components/ingredient/DeleteIngredientButton.tsx",
                  "@/lib/ingredient/serialize-ingredients.ts"]
imports:         ["react", "next/server", "next/link", "@/lib/db",
                  "@/components/ui/button", "@/components/ui/card",
                  "@/components/ingredient/IngredientCard",
                  "@/components/ingredient/DeleteIngredientButton",
                  "@/lib/ingredient/serialize-ingredients"]
exports:         ["default IngredientsPage"]
useBy:           []

userStories:     ["*en tant que je veux lister les ingrédients"]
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
import { IngredientCard } from "@/components/ingredient/IngredientCard";
import { DeleteIngredientButton } from "@/components/ingredient/DeleteIngredientButton";
import { serializeIngredientsToImportJson } from "@/lib/ingredient/serialize-ingredients";

async function IngredientsList() {
  await connection();

  const ingredients = await prisma.ingredient.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    select: { id: true, saveIngredients: true, createdAt: true },
  });

  const jsonExport = serializeIngredientsToImportJson(ingredients);

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Ingrédients
          </h1>
          <p className="text-sm text-muted-foreground">
            {ingredients.length} ingrédient{ingredients.length > 1 ? "s" : ""}{" "}
            actif{ingredients.length > 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/business/reciepe/ingredients/new"
            className={buttonVariants({ size: "sm" })}
          >
            Nouveau
          </Link>
          <Link
            href="/business/reciepe/ingredients/trash"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Corbeille
          </Link>
        </div>
      </header>

      {ingredients.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Aucun ingrédient</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Créez votre premier ingrédient pour commencer.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {ingredients.map((ing) => (
            <IngredientCard
              key={ing.id}
              id={ing.id}
              saveIngredients={ing.saveIngredients}
              actions={<DeleteIngredientButton id={ing.id} />}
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

export default function IngredientsPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement des ingrédients…
          </div>
        }
      >
        <IngredientsList />
      </Suspense>
    </main>
  );
}