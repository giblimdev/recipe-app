/*
path :           app/(app)/business/reciepe/ingredients/trash/page.tsx
tag :            ["ingredient", "page", "trash", "crud"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Corbeille des ingrédients (deletedAt != null). Actions :
                 restaurer, supprimer définitivement.
                 Rendu dynamique via await connection() dans un composant
                 enfant enveloppé de <Suspense> (cacheComponents: true).
flow:            TrashIngredientsPage → <Suspense> → TrashIngredientsList
                 (await connection() → prisma.ingredient.findMany where
                 deletedAt != null → IngredientCard + Restore/HardDelete).
ecosystem:       Ingredient = [ ...voir lib/validations/ingredient.ts... ]
relatedFiles:    ["@/lib/db", "@/components/ingredient/IngredientCard.tsx",
                  "@/components/ingredient/RestoreIngredientButton.tsx",
                  "@/components/ingredient/HardDeleteIngredientButton.tsx"]
imports:         ["react", "next/server", "@/lib/db",
                  "@/components/ui/card",
                  "@/components/ingredient/IngredientCard",
                  "@/components/ingredient/RestoreIngredientButton",
                  "@/components/ingredient/HardDeleteIngredientButton"]
exports:         ["default TrashIngredientsPage"]
useBy:           []

userStories:     ["*en tant que je veux consulter la corbeille des ingrédients"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { IngredientCard } from "@/components/ingredient/IngredientCard";
import { RestoreIngredientButton } from "@/components/ingredient/RestoreIngredientButton";
import { HardDeleteIngredientButton } from "@/components/ingredient/HardDeleteIngredientButton";

async function TrashIngredientsList() {
  await connection();

  const ingredients = await prisma.ingredient.findMany({
    where: { deletedAt: { not: null } },
    orderBy: { deletedAt: "desc" },
    select: { id: true, saveIngredients: true },
  });

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Corbeille — Ingrédients
      </h1>

      {ingredients.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Corbeille vide</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Aucun ingrédient supprimé.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {ingredients.map((ing) => (
            <IngredientCard
              key={ing.id}
              id={ing.id}
              saveIngredients={ing.saveIngredients}
              actions={
                <div className="flex gap-1.5">
                  <RestoreIngredientButton id={ing.id} />
                  <HardDeleteIngredientButton id={ing.id} />
                </div>
              }
            />
          ))}
        </div>
      )}
    </>
  );
}

export default function TrashIngredientsPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement de la corbeille…
          </div>
        }
      >
        <TrashIngredientsList />
      </Suspense>
    </main>
  );
}