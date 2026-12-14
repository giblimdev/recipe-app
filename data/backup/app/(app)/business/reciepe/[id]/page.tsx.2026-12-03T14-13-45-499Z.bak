/*
path :           app/(app)/business/reciepe/[id]/page.tsx
tag :            ["recipe", "page", "detail", "crud"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page détail d'une recette active. Affiche titre, description,
                 méta, ingrédients, étapes. Liens Éditer / Retour.
                 Rendu dynamique via <Suspense> : params et Prisma sont lus
                 dans un composant enfant (cacheComponents: true).
flow:            RecipeDetailPage → <Suspense> → RecipeDetailContent
                 (await params → await connection() → findUnique → notFound()
                 → rendu lecture seule).
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/lib/db", "@/components/ui/card", "@/components/ui/badge",
                  "@/lib/validations/recipe"]
imports:         ["react", "next/server", "next/link", "next/navigation",
                  "@/lib/db", "@/components/ui/card", "@/components/ui/badge",
                  "@/components/ui/button", "@/lib/validations/recipe"]
exports:         ["default RecipeDetailPage"]
useBy:           []

userStories:     ["*en tant que je veux consulter une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { RecipeContentInput } from "@/lib/validations/recipe";

type PageProps = { params: Promise<{ id: string }> };

async function RecipeDetailContent({ params }: PageProps) {
  const { id } = await params;
  await connection();

  const recipe = await prisma.saveReciepes.findUnique({
    where: { id },
    select: { id: true, saveReciepes: true, deletedAt: true },
  });
  if (!recipe || recipe.deletedAt) notFound();

  const content =
    recipe.saveReciepes && typeof recipe.saveReciepes === "object"
      ? (recipe.saveReciepes as RecipeContentInput)
      : null;
  if (!content) notFound();

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {content.title}
          </h1>
          {content.description ? (
            <p className="mt-1 text-sm text-muted-foreground">
              {content.description}
            </p>
          ) : null}
        </div>
        <div className="flex gap-2">
          <Link
            href={`/business/reciepe/${recipe.id}/edit`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Éditer
          </Link>
          <Link
            href="/business/reciepe"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Retour
          </Link>
        </div>
      </header>

      <div className="flex flex-wrap gap-1.5">
        <Badge variant="secondary" className="tabular-nums">
          Prépa {content.prepTimeMinutes} min
        </Badge>
        <Badge variant="secondary" className="tabular-nums">
          Cuisson {content.cookTimeMinutes} min
        </Badge>
        <Badge variant="outline" className="tabular-nums">
          {content.servings} portions
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ingrédients</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1.5">
          {content.ingredients.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun ingrédient.</p>
          ) : (
            content.ingredients.map((ing, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="min-w-0 truncate">
                  {ing.name}
                  {ing.note ? (
                    <span className="ml-1 text-xs text-muted-foreground">
                      ({ing.note})
                    </span>
                  ) : null}
                </span>
                <span className="shrink-0 tabular-nums text-muted-foreground">
                  {ing.quantity} {ing.unit}
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Étapes</CardTitle>
        </CardHeader>
        <CardContent>
          {content.steps.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune étape.</p>
          ) : (
            <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm">
              {content.steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>
    </>
  );
}

export default function RecipeDetailPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement de la recette…
          </div>
        }
      >
        <RecipeDetailContent params={params} />
      </Suspense>
    </main>
  );
}