/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/new/page.tsx
tag :            ["page", "ingredient", "create", "server", "blocking-route"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page de création d'ingrédient. Page authentifiée et
                 team-scoped → `export const instant = false`. Résout le
                 contexte, fetch les listes d'allergènes et catégories,
                 rend IngredientForm mode="create" avec ces options, dans
                 un hero gradient cohérent avec le reste du module.
                 Le CTA "Retour" est un <Link> stylé avec buttonVariants.

flow:            params → resolveRecipeContext (auth) → Promise.all([
                 listAllergensAction, listCategoriesAction]) →
                 <IngredientForm mode="create" />.

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-form.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/allergen.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/IngredientCategory.ts"]
imports:         ["next/link", "lucide-react",
                  "@/components/ui/button", "@/lib/utils",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/allergen",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/IngredientCategory",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-form"]
exports:         ["default", "instant"]
useBy:           []

userStories:     ["*en tant qu'utilisateur je veux créer un ingrédient de référence"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

export const instant = false;

import Link from "next/link";
import { ArrowLeft, Carrot, Plus, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { resolveRecipeContext } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe";
import { listAllergensAction } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/allergen";
import { listCategoriesAction } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/IngredientCategory";
import { IngredientForm } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-form";

type PageProps = { params: Promise<{ wslug: string; tslug: string }> };

export default async function NewIngredientPage({ params }: PageProps) {
  const { wslug, tslug } = await params;
  await resolveRecipeContext(wslug, tslug);

  const [allergens, categories] = await Promise.all([
    listAllergensAction(),
    listCategoriesAction(),
  ]);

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
        <span className="font-medium text-foreground">Nouveau</span>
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
                  Nouvel ingrédient
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <Plus className="h-3 w-3" />
                  Création
                </span>
              </div>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                Renseignez les informations et associez les allergènes et
                catégories.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
            <Link
              href={basePath}
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "gap-1.5",
              )}
            >
              <ArrowLeft className="h-4 w-4" />
              Retour
            </Link>
          </div>
        </div>
      </section>

      <section aria-label="Formulaire de création" className="pt-2">
        <div className="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Détails de l&apos;ingrédient</span>
        </div>
        <IngredientForm
          mode="create"
          wslug={wslug}
          tslug={tslug}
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
