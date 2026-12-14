/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/[islug]/page.tsx
tag :            ["page", "ingredient", "detail", "server", "blocking-route"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page détail d'un ingrédient. Page authentifiée et
                 team-scoped → `export const instant = false`. Résout le 
                 contexte, fetch via getIngredientAction(id), notFound()
                 si absent. Affiche nom, description, image, unité par
                 défaut, prix, allergènes, catégories, dans une mise en
                 page deux colonnes (aperçu + fiches). Vue lecture seule.
                 CTA "Retour" en <Link> stylé.

flow:            params → resolveRecipeContext (auth) → getIngredientAction →
                 notFound() ou rendu.

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts",
                  "@/lib/constants.ts"]
imports:         ["next/link", "next/navigation", "lucide-react",
                  "@/components/ui/button", "@/lib/constants", "@/lib/utils",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo",
                  "@/lib/generated/prisma/client"]
exports:         ["default", "instant"]
useBy:           []

userStories:     ["*en tant qu'utilisateur je veux consulter les détails d'un ingrédient"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

export const instant = false;

import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, Carrot, Tag } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { UNIT_META } from "@/lib/constants";
import { resolveRecipeContext } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe";
import { getIngredientAction } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo";
import type { Unit } from "@/lib/generated/prisma/client";

type PageProps = {
  params: Promise<{ wslug: string; tslug: string; islug: string }>;
};

function formatPrice(value: unknown): string {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return "—";
  return number.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
}

export default async function IngredientDetailPage({ params }: PageProps) {
  const { wslug, tslug, islug } = await params;
  await resolveRecipeContext(wslug, tslug);

  const ingredient = await getIngredientAction(islug);
  if (!ingredient) notFound();

  const basePath = `/business/workspace/${wslug}/teams/${tslug}/recipe/ingredients`;
  const recipeBase = `/business/workspace/${wslug}/teams/${tslug}/recipe`;
  const workspaceBase = `/business/workspace/${wslug}`;
  const teamBase = `${workspaceBase}/teams/${tslug}`;

  const defaultUnitMeta = ingredient.defaultUnit
    ? UNIT_META[ingredient.defaultUnit as Unit]
    : null;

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
        <span className="truncate font-medium text-foreground">
          {ingredient.name}
        </span>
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
                {ingredient.name}
              </h1>
              {ingredient.description ? (
                <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                  {ingredient.description}
                </p>
              ) : null}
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

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <div className="aspect-square w-full overflow-hidden rounded-xl border bg-muted">
            {ingredient.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={ingredient.imageUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Carrot className="h-16 w-16 text-muted-foreground/30" />
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-2">
          <dl className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1 rounded-xl border bg-card p-4 shadow-sm">
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                Unité par défaut
              </dt>
              <dd className="text-base font-semibold">
                {defaultUnitMeta
                  ? `${defaultUnitMeta.label} (${defaultUnitMeta.symbol})`
                  : "—"}
              </dd>
            </div>
            <div className="flex flex-col gap-1 rounded-xl border bg-card p-4 shadow-sm">
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                Prix unitaire
              </dt>
              <dd className="text-base font-semibold tabular-nums">
                {formatPrice(ingredient.unitPrice)}
              </dd>
            </div>
          </dl>

          <div className="flex flex-col gap-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              Allergènes
            </h2>
            {ingredient.allergens.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Aucun allergène associé.
              </p>
            ) : (
              <ul className="flex flex-wrap gap-1.5">
                {ingredient.allergens.map((allergen) => (
                  <li
                    key={allergen.id}
                    className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                  >
                    {allergen.name}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Tag className="h-4 w-4 text-muted-foreground" />
              Catégories
            </h2>
            {ingredient.ingredientCategories.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune catégorie.</p>
            ) : (
              <ul className="flex flex-wrap gap-1.5">
                {ingredient.ingredientCategories.map((category) => (
                  <li
                    key={category.id}
                    className="inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-xs font-medium"
                  >
                    {category.name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
