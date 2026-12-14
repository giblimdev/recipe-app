/*
path :           app/(app)/business/reciepe/trash/page.tsx
tag :            ["recipe", "page", "trash", "crud"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Corbeille des recettes (deletedAt != null). Actions :
                 restaurer, supprimer définitivement.
flow:            Server Component → findMany where deletedAt != null →
                 RecipeCard + Restore/HardDelete.
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/lib/db", "@/components/recipe/RecipeCard.tsx",
                  "@/components/recipe/RestoreRecipeButton.tsx",
                  "@/components/recipe/HardDeleteRecipeButton.tsx"]
imports:         ["@/lib/db", "@/components/ui/card",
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { RecipeCard } from "@/components/recipe/RecipeCard";
import { RestoreRecipeButton } from "@/components/recipe/RestoreRecipeButton";
import { HardDeleteRecipeButton } from "@/components/recipe/HardDeleteRecipeButton";

export const dynamic = "force-dynamic";

export default async function TrashRecipesPage() {
  const recipes = await prisma.saveReciepes.findMany({
    where: { deletedAt: { not: null } },
    orderBy: { deletedAt: "desc" },
    select: { id: true, saveReciepes: true },
  });

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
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
    </main>
  );
}