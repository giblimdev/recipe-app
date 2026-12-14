/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/page.tsx
tag :            ["page", "ingredient", "list", "server", "blocking-route"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page liste du référentiel d'ingrédients. Page authentifiée
                 et team-scoped → `export const instant = false` (sinon
                 "uncached data during prerendering" sur resolveRecipeContext).
                 Résout le contexte, fetch tous les ingrédients via
                 listIngredientsAction, affiche un tableau responsive
                 (nom, catégories, unité, prix) et un CTA « Nouvel ingrédient ».
                 Breadcrumb + hero gradient cohérents avec le reste du module.
                 Les CTA sont des <Link> stylés avec buttonVariants.

flow:            params → resolveRecipeContext (auth) → listIngredientsAction →
                 rendu tableau ou EmptyState.

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/empty-state.tsx",
                  "@/lib/constants.ts"]
imports:         ["next/link", "lucide-react",
                  "@/components/ui/button", "@/lib/constants", "@/lib/utils",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/empty-state"]
exports:         ["default", "instant"]
useBy:           []

userStories:     ["*en tant qu'utilisateur je veux consulter tous mes ingrédients de référence"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

export const instant = false;

import Link from "next/link";
import { ArrowLeft, Carrot, Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { UNIT_META } from "@/lib/constants";
import { resolveRecipeContext } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe";
import { listIngredientsAction } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo";
import { EmptyState } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/empty-state";
import type { Unit } from "@/lib/generated/prisma/client";

type PageProps = { params: Promise<{ wslug: string; tslug: string }> };

function formatPrice(value: unknown): string {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return "—";
  return number.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
}

export default async function IngredientsPage({ params }: PageProps) {
  const { wslug, tslug } = await params;
  await resolveRecipeContext(wslug, tslug);
  const ingredients = await listIngredientsAction();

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
        <span className="font-medium text-foreground">Ingrédients</span>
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
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Ingrédients
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {ingredients.length} ingrédient
                {ingredients.length > 1 ? "s" : ""} de référence
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
            <Link
              href={`${basePath}/new`}
              className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
            >
              <Plus className="h-4 w-4" />
              Nouvel ingrédient
            </Link>
            <Link
              href={recipeBase}
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "gap-1.5",
              )}
            >
              <ArrowLeft className="h-4 w-4" />
              Recettes
            </Link>
          </div>
        </div>
      </section>

      {ingredients.length === 0 ? (
        <EmptyState
          title="Aucun ingrédient de référence"
          description="Ajoutez des ingrédients pour calculer automatiquement le coût des recettes."
          action={
            <Link
              href={`${basePath}/new`}
              className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
            >
              <Plus className="h-4 w-4" />
              Créer un ingrédient
            </Link>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3 text-left font-medium">
                  Nom
                </th>
                <th
                  scope="col"
                  className="hidden px-4 py-3 text-left font-medium sm:table-cell"
                >
                  Catégories
                </th>
                <th scope="col" className="px-4 py-3 text-left font-medium">
                  Unité
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  Prix unit.
                </th>
              </tr>
            </thead>
            <tbody>
              {ingredients.map((ingredient) => (
                <tr
                  key={ingredient.id}
                  className="border-t transition-colors hover:bg-muted/30"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`${basePath}/${ingredient.id}`}
                      className="font-medium hover:underline"
                    >
                      {ingredient.name}
                    </Link>
                  </td>
                  <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">
                    {ingredient.ingredientCategories.length === 0
                      ? "—"
                      : ingredient.ingredientCategories
                          .map((c) => c.name)
                          .join(", ")}
                  </td>
                  <td className="px-4 py-3">
                    {ingredient.defaultUnit
                      ? UNIT_META[ingredient.defaultUnit as Unit].symbol
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {formatPrice(ingredient.unitPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
