/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/[islug]/edit/page.tsx
tag :            ["page", "ingredient", "edit", "server", "blocking-route"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page d'édition d'un ingrédient. Page authentifiée et
                 team-scoped → `export const instant = false`. Résout le
                 contexte, charge l'ingrédient + les listes d'allergènes et
                 catégories, puis rend IngredientForm mode="edit" pré-rempli.
                 Sur succès, le form redirige vers /ingredients/<id>.

flow:            params → resolveRecipeContext (auth) → Promise.all([
                 getIngredientAction, listAllergensAction, listCategoriesAction])
                 → notFound() ou <IngredientForm mode="edit" />.

ecosystem:       Ingredient = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/[islug]/edit/page.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-form.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/allergen.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/IngredientCategory.ts",
                 ]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-form.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts"]
imports:         ["next/link", "next/navigation", "lucide-react",
                  "@/components/ui/button", "@/lib/utils",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/allergen",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/IngredientCategory",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-form"]
exports:         ["default", "instant"]
useBy:           []

userStories:     ["*en tant qu'utilisateur je veux modifier un ingrédient existant"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

export const instant = false;

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Carrot, Pencil, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { resolveRecipeContext } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe";
import { getIngredientAction } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo";
import { listAllergensAction } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/allergen";
import { listCategoriesAction } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/IngredientCategory";
import { IngredientForm } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-form";
import type { Unit } from "@/lib/generated/prisma/client";

type PageProps = {
  params: Promise<{ wslug: string; tslug: string; islug: string }>;
};

export default async function EditIngredientPage({ params }: PageProps) {
  const { wslug, tslug, islug } = await params;
  await resolveRecipeContext(wslug, tslug);

  const [ingredient, allergens, categories] = await Promise.all([
    getIngredientAction(islug),
    listAllergensAction(),
    listCategoriesAction(),
  ]);

  if (!ingredient) notFound();

  const basePath = `/business/workspace/${wslug}/teams/${tslug}/recipe/ingredients`;
  const recipeBase = `/business/workspace/${wslug}/teams/${tslug}/recipe`;
  const workspaceBase = `/business/workspace/${wslug}`;
  const teamBase = `${workspaceBase}/teams/${tslug}`;

  return (
    <div className="m-8 flex flex-col gap-8">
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
          href={recipeBase}
          className="transition-colors hover:text-foreground"
        >
          Recettes
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={basePath}
          className="transition-colors hover:text-foreground"
        >
          Ingrédients
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`${basePath}/${ingredient.id}`}
          className="truncate transition-colors hover:text-foreground"
        >
          {ingredient.name}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-foreground">Édition</span>
      </nav>

      <section className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-emerald-500/5 via-background to-amber-500/10 p-6 shadow-sm sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-amber-500/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-500 text-white shadow-md">
              <Carrot className="h-7 w-7" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Modifier l&apos;ingrédient
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <Pencil className="h-3 w-3" />
                  Édition
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {ingredient.name}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
            <Link
              href={`${basePath}/${ingredient.id}`}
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
          <span>Détails de l&apos;ingrédient</span>
        </div>
        <IngredientForm
          mode="edit"
          wslug={wslug}
          tslug={tslug}
          ingredientId={ingredient.id}
          defaultValues={{
            name: ingredient.name,
            description: ingredient.description ?? undefined,
            imageUrl: ingredient.imageUrl ?? undefined,
            defaultUnit: (ingredient.defaultUnit as Unit | null) ?? null,
            unitPrice: Number(ingredient.unitPrice),
            displayOrder: ingredient.displayOrder,
            allergenIds: ingredient.allergens.map((a) => a.id),
            categoryIds: ingredient.ingredientCategories.map((c) => c.id),
          }}
          allergens={allergens.map((a) => ({
            id: a.id,
            name: a.name,
            description: a.description,
            displayOrder: a.displayOrder,
          }))}
          categories={categories.map((c) => ({
            id: c.id,
            name: c.name,
            description: c.description,
            displayOrder: c.displayOrder,
          }))}
        />
      </section>
    </div>
  );
}
