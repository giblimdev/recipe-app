/*
path :           app/(app)/business/reciepe/[id]/edit/page.tsx
tag :            ["recipe", "page", "edit", "crud"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page d'édition d'une recette. Charge la SaveReciepes et
                 rend RecipeForm mode edit. 404 si introuvable ou supprimée.
flow:            Server Component → params.id → findUnique → notFound() →
                 RecipeForm mode edit.
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/lib/db", "@/components/recipe/RecipeForm.tsx",
                  "@/lib/validations/recipe"]
imports:         ["next/navigation", "@/lib/db",
                  "@/components/recipe/RecipeForm",
                  "@/lib/validations/recipe"]
exports:         ["default EditRecipePage"]
useBy:           []

userStories:     ["*en tant que je veux éditer une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { RecipeForm } from "@/components/recipe/RecipeForm";
import type { RecipeContentInput } from "@/lib/validations/recipe";

type PageProps = { params: Promise<{ id: string }> };

export default async function EditRecipePage({ params }: PageProps) {
  const { id } = await params;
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
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Éditer la recette
      </h1>
      <RecipeForm mode="edit" initial={{ id: recipe.id, content }} />
    </main>
  );
}