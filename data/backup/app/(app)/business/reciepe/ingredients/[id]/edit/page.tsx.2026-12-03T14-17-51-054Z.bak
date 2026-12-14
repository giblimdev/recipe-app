/*
path :           app/(app)/business/reciepe/ingredients/[id]/edit/page.tsx
tag :            ["ingredient", "page", "edit", "crud"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page d'édition d'un Ingredient. Charge l'ingrédient et rend
                 IngredientForm en mode "edit". 404 si introuvable.
                 Rendu dynamique via <Suspense> : params et Prisma sont lus
                 dans un composant enfant (cacheComponents: true).
flow:            EditIngredientPage → <Suspense> → EditIngredientContent
                 (await params → await connection() → findUnique →
                 notFound() → IngredientForm mode edit).
ecosystem:       Ingredient = [ ...voir lib/validations/ingredient.ts... ]
relatedFiles:    ["@/lib/db", "@/components/ingredient/IngredientForm.tsx",
                  "@/lib/validations/ingredient"]
imports:         ["react", "next/server", "next/navigation", "@/lib/db",
                  "@/components/ingredient/IngredientForm",
                  "@/lib/validations/ingredient"]
exports:         ["default EditIngredientPage"]
useBy:           []

userStories:     ["*en tant que je veux éditer un ingrédient"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { IngredientForm } from "@/components/ingredient/IngredientForm";
import type { IngredientLineInput } from "@/lib/validations/ingredient";

type PageProps = { params: Promise<{ id: string }> };

async function EditIngredientContent({ params }: PageProps) {
  const { id } = await params;
  await connection();

  const ingredient = await prisma.ingredient.findUnique({
    where: { id },
    select: { id: true, saveIngredients: true, deletedAt: true },
  });
  if (!ingredient || ingredient.deletedAt) notFound();

  const lines = Array.isArray(ingredient.saveIngredients)
    ? (ingredient.saveIngredients as IngredientLineInput[])
    : [];

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Éditer l&apos;ingrédient
      </h1>
      <IngredientForm mode="edit" initial={{ id: ingredient.id, lines }} />
    </>
  );
}

export default function EditIngredientPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement de l&apos;ingrédient…
          </div>
        }
      >
        <EditIngredientContent params={params} />
      </Suspense>
    </main>
  );
}