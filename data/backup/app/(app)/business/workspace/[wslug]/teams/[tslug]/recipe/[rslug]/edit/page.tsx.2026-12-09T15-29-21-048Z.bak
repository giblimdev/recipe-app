/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/[rslug]/edit/page.tsx
tag :            ["page", "recipe", "edit", "server", "blocking-route"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page d'édition d'une recette. Page authentifiée et
                 team-scoped → `export const instant = false`. Résout le
                 contexte, fetch par slug, mappe RecipeFull →
                 Partial<RecipeCreateInput> (Decimal → number, dates
                 retirées) et rend RecipeForm mode="edit" pré-rempli, dans
                 un hero gradient cohérent avec les autres pages du module.
                 Les CTA sont des <Link> stylés avec buttonVariants.

flow:            params → resolveRecipeContext (auth) → findRecipeBySlug →
                 notFound() ou <RecipeForm mode="edit" defaultValues />.

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service.ts",
                  "@/lib/validations/recipe.ts"]
imports:         ["next/link",
                  "next/navigation",
                  "lucide-react",
                  "@/components/ui/button",
                  "@/lib/utils",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form",
                  "@/lib/validations/recipe"]
exports:         ["default", "instant"]
useBy:           []

userStories:     ["*en tant qu'utilisateur je veux modifier une recette existante sans perdre mes données"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

// Cette page dépend de la session Better Auth (non prérendable).
export const instant = false;

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChefHat, Pencil, Sparkles } from "lucide-react";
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
  const workspaceBase = `/business/workspace/${wslug}`;
  const teamBase = `${workspaceBase}/teams/${tslug}`;

  return (
    <div className="m-58 flex flex-col gap-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Fil d'Ariane"
        className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
      >
        <Link
          href="/business/workspace"
          className="transition-colors hover:text-foreground"
        >
          Workspaces
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={workspaceBase}
          className="transition-colors hover:text-foreground"
        >
          {wslug}
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={teamBase}
          className="transition-colors hover:text-foreground"
        >
          {tslug}
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={basePath}
          className="transition-colors hover:text-foreground"
        >
          Recettes
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`${basePath}/${recipe.slug}`}
          className="truncate transition-colors hover:text-foreground"
        >
          {recipe.title}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-foreground">Édition</span>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-violet-500/5 via-background to-emerald-500/10 p-6 shadow-sm sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-violet-500/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-violet-500 text-white shadow-md">
              <ChefHat className="h-7 w-7" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Modifier la recette
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <Pencil className="h-3 w-3" />
                  Édition
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {recipe.title}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
            <Link
              href={`${basePath}/${recipe.slug}`}
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "gap-1.5",
              )}
            >
              <ArrowLeft className="h-4 w-4" />
              Retour au détail
            </Link>
          </div>
        </div>
      </section>

      {/* Formulaire */}
      <section aria-label="Formulaire d'édition" className="pt-2">
        <div className="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Détails de la recette</span>
        </div>
        <RecipeForm
          mode="edit"
          wslug={wslug}
          tslug={tslug}
          recipeId={recipe.recipeid}
          defaultValues={toFormValues(recipe)}
        />
      </section>
    </div>
  );
}
