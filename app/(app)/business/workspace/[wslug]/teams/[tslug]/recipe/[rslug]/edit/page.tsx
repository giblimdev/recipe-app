/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/[rslug]/edit/page.tsx
tag :            ["page", "recipe", "edit", "server", "blocking-route", "ingredient-linker"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page d'édition d'une recette. Page authentifiée et
                 team-scoped → `export const instant = false`. Résout le
                 contexte, fetch par slug, mappe RecipeFull →
                 Partial<RecipeCreateInput> en PRÉSERVANT les ids des
                 RecipeIngredient (indispensable pour que le service fasse
                 des UPDATE au lieu de delete+recreate), puis rend RecipeForm
                 mode="edit" pré-rempli.
                 NOUVEAU : sous le formulaire, un panneau
                 « Rattacher les ingrédients au référentiel » qui liste les
                 ingrédients et permet de les rattacher / détacher / créer
                 à la volée via RecipeIngredientsLinker. Ce panneau persiste
                 immédiatement en DB, indépendamment du formulaire RHF
                 ci-dessus — d'où l'avertissement affiché à l'utilisateur :
                 faire les rattachements APRÈS avoir sauvegardé le formulaire,
                 sinon la soumission suivante du formulaire écrasera l'état
                 local des ingredientId (comportement RHF).
flow:            params → resolveRecipeContext (auth) → findRecipeBySlug →
                 notFound() → <RecipeForm mode="edit" defaultValues /> +
                 <RecipeIngredientsLinker ingredients />.
ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-ingredients-linker.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service.ts",
                  "@/lib/validations/recipe.ts"]
imports:         ["next/link", "next/navigation", "lucide-react",
                  "@/components/ui/button", "@/lib/utils",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-ingredients-linker",
                  "@/lib/validations/recipe"]
exports:         ["default", "instant"]
useBy:           []

userStories:     ["*en tant qu'utilisateur je veux modifier une recette existante sans perdre mes données",
                  "*en tant qu'utilisateur je veux rattacher les ingrédients de ma recette au référentiel",
                  "*en tant qu'utilisateur je veux créer un ingrédient du référentiel à la volée s'il n'existe pas"]
status:          planned
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/

export const instant = false;

import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ChefHat,
  Link2,
  Pencil,
  Sparkles,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { resolveRecipeContext } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe";
import {
  findRecipeBySlug,
  type RecipeFull,
} from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service";
import { RecipeForm } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form";
import { RecipeIngredientsLinker } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-ingredients-linker";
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
      id: ri.id, // ← indispensable pour que le service fasse des UPDATE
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
    <div className="flex flex-col gap-8">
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

      {/* ── NOUVEAU : rattachement au référentiel (après le formulaire) ── */}
      <section
        aria-label="Rattacher les ingrédients au référentiel"
        className="rounded-2xl border bg-card p-5 shadow-sm"
      >
        <div className="mb-3 flex items-center gap-2">
          <Link2 className="h-4 w-4 text-muted-foreground" aria-hidden />
          <h2 className="text-base font-semibold">
            Rattacher les ingrédients au référentiel
          </h2>
        </div>

        {/* Avertissement sur le conflit avec le formulaire ci-dessus */}
        <div
          role="note"
          className="mb-4 flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-500/5 p-3 text-xs text-amber-800 dark:text-amber-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>
            Ces rattachements sont enregistrés <strong>immédiatement</strong>,
            indépendamment du formulaire. Si vous modifiez le formulaire
            ci-dessus après avoir rattaché un ingrédient, la sauvegarde du
            formulaire écrasera le rattachement (le formulaire envoie
            l&apos;état local des <code>ingredientId</code>). Faites vos
            rattachements <strong>en dernier</strong>, ou revenez sur cette page
            après sauvegarde du formulaire.
          </p>
        </div>

        <RecipeIngredientsLinker
          ingredients={recipe.ingredients.map((ri) => ({
            id: ri.id,
            name: ri.name,
            ingredientId: ri.ingredientId,
          }))}
        />
      </section>
    </div>
  );
}
