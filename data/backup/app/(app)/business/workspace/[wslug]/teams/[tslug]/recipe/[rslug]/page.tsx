/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/[rslug]/edit/page.tsx
tag :            ["page", "recipe", "edit", "server"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page d'édition d'une recette. Résout le contexte, fetch par
                 slug, mappe RecipeFull → Partial<RecipeCreateInput> (Decimal
                 → number, dates retirées) et rend RecipeForm mode="edit"
                 pré-rempli. Le bouton "← Retour au détail" est un <Link>
                 stylé avec buttonVariants (navigation, pas bouton).

flow:            params → resolveRecipeContext → findRecipeBySlug → notFound()
                 ou <RecipeForm mode="edit" defaultValues={formValues} />.

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service.ts",
                  "@/lib/validations/recipe.ts"]
imports:         ["next/link",
                  "next/navigation",
                  "@/components/ui/button",
                  "@/lib/utils",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form",
                  "@/lib/validations/recipe"]
exports:         ["default"]
useBy:           []

userStories:     ["*en tant qu'utilisateur je veux modifier une recette existante sans perdre mes données"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { resolveRecipeContext } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe";
import {
  findRecipeBySlug,
  type RecipeFull,
} from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service";
import { RecipeForm } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form";
import type { RecipeCreateInput } from "@/lib/validations/recipe";

type PageProps = {
  params: Promise<{ wslug: string; tslug: string; rslug: string }>;
};

function toFormValues(recipe: RecipeFull): Partial<RecipeCreateInput> {
  return {
    title: recipe.title,
    slug: recipe.slug,
    description: recipe.description ?? undefined,
    imageUrl: recipe.imageUrl ?? undefined,
    category: recipe.category ?? undefined,
    cuisine: recipe.cuisine ?? undefined,
    difficulty: recipe.difficulty,
    language: recipe.language ?? undefined,
    servings: recipe.servings,
    yieldQuantity:
      recipe.yieldQuantity != null ? Number(recipe.yieldQuantity) : null,
    yieldUnit: recipe.yieldUnit,
    unitEstimatedCost:
      recipe.unitEstimatedCost != null
        ? Number(recipe.unitEstimatedCost)
        : null,
    status: recipe.status,
    prepMinutes: recipe.prepMinutes,
    cookMinutes: recipe.cookMinutes,
    ingredients: recipe.ingredients.map((ri) => ({
      name: ri.name,
      description: ri.description ?? undefined,
      quantity: ri.quantity != null ? Number(ri.quantity) : null,
      unit: ri.unit,
      displayOrder: ri.displayOrder,
      ingredientId: ri.ingredientId,
    })),
    steps: recipe.steps.map((step) => ({
      instruction: step.instruction,
      durationMin: step.durationMin,
      displayOrder: step.displayOrder,
    })),
  };
}

export default async function RecipeEditPage({ params }: PageProps) {
  const { wslug, tslug, rslug } = await params;
  const context = await resolveRecipeContext(wslug, tslug);
  const recipe = await findRecipeBySlug({ context, slug: rslug });
  if (!recipe) notFound();

  const basePath = `/business/workspace/${wslug}/teams/${tslug}/recipe`;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Modifier la recette</h1>
          <p className="text-sm text-muted-foreground">{recipe.title}</p>
        </div>
        <Link
          href={`${basePath}/${recipe.slug}`}
          className={cn(buttonVariants({ variant: "ghost" }))}
        >
          ← Retour au détail
        </Link>
      </header>

      <RecipeForm
        mode="edit"
        wslug={wslug}
        tslug={tslug}
        recipeId={recipe.recipeid}
        defaultValues={toFormValues(recipe)}
      />
    </div>
  );
}
