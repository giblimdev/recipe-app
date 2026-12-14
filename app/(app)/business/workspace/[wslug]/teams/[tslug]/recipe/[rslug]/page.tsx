/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/[rslug]/page.tsx
tag :            ["page", "recipe", "detail", "server", "blocking-route", "ingredient-linker"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page détail d'une recette. Page authentifiée et
                 team-scoped : resolveRecipeContext dépend de la session
                 Better Auth, qui n'est pas prérendable →
                 `export const instant = false` déclare la route comme
                 blocking. Résout le contexte, fetch par slug via
                 findRecipeBySlug, notFound() si absent, puis rend
                 RecipeDetail avec breadcrumb + hero gradient (icône,
                 badges catégorie/cuisine/difficulté, actions Modifier /
                 Retour). Les CTA sont des <Link> stylés avec
                 buttonVariants (navigation, pas bouton).
                 NOUVEAU : sous RecipeDetail, un panneau
                 « Rattacher les ingrédients au référentiel » qui liste
                 chaque RecipeIngredient et permet de le rattacher /
                 détacher / créer à la volée via RecipeIngredientsLinker.
                 La persistance est immédiate (Server Actions dédiées),
                 indépendamment du formulaire d'édition — évite tout
                 conflit react-hook-form. 

flow:            params → resolveRecipeContext (auth) → findRecipeBySlug →
                 notFound() ou <RecipeDetail /> + <RecipeIngredientsLinker
                 ingredients={recipe.ingredients.map(ri => ({ id, name,
                 ingredientId }))} />.

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-detail.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-ingredients-linker.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe.ts"]
imports:         ["next/link",
                  "next/navigation",
                  "lucide-react",
                  "@/components/ui/button",
                  "@/components/ui/badge",
                  "@/lib/constants",
                  "@/lib/utils",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-detail",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-ingredients-linker"]
exports:         ["default", "instant"]
useBy:           []

userStories:     ["*en tant qu'utilisateur je veux consulter une recette complète",
                  "*en tant qu'utilisateur je veux rattacher les ingrédients de ma recette au référentiel pour hériter des allergènes",
                  "*en tant qu'utilisateur je veux créer un ingrédient du référentiel à la volée s'il n'existe pas"]
status:          planned
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/

// Cette page dépend de la session Better Auth (non prérendable).
export const instant = false;

import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ChefHat,
  Clock,
  Link2,
  Pencil,
  Users,
  Utensils,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { DIFFICULTY_META, RECIPE_STATUS_META } from "@/lib/constants";
import { resolveRecipeContext } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe";
import { findRecipeBySlug } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service";
import { RecipeDetail } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-detail";
import { RecipeIngredientsLinker } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-ingredients-linker";

type PageProps = {
  params: Promise<{ wslug: string; tslug: string; rslug: string }>;
};

export default async function RecipeDetailPage({ params }: PageProps) {
  const { wslug, tslug, rslug } = await params;
  const context = await resolveRecipeContext(wslug, tslug);
  const recipe = await findRecipeBySlug({ context, slug: rslug });
  if (!recipe) notFound();

  const basePath = `/business/workspace/${wslug}/teams/${tslug}/recipe`;
  const workspaceBase = `/business/workspace/${wslug}`;
  const teamBase = `${workspaceBase}/teams/${tslug}`;

  const difficultyMeta = DIFFICULTY_META[recipe.difficulty];
  const statusMeta = RECIPE_STATUS_META[recipe.status];

  return (
    <div className="m-8 p-5 flex flex-col gap-8">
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
        <span className="truncate font-medium text-foreground">
          {recipe.title}
        </span>
      </nav>

      {/* Hero */}
      <section className="m-8 relative overflow-hidden rounded-2xl border bg-gradient-to-br from-violet-500/5 via-background to-amber-500/10 p-6 shadow-sm sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-violet-500/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-amber-500/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-violet-500 text-white shadow-md">
              <ChefHat className="h-7 w-7" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  {recipe.title}
                </h1>
                <Badge variant="secondary" className="shrink-0">
                  {statusMeta.label}
                </Badge>
              </div>
              {recipe.description ? (
                <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                  {recipe.description}
                </p>
              ) : null}

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Utensils className="h-3.5 w-3.5" />
                  {difficultyMeta.label}
                </span>
                {recipe.servings ? (
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {recipe.servings} portion{recipe.servings > 1 ? "s" : ""}
                  </span>
                ) : null}
                {recipe.prepMinutes || recipe.cookMinutes ? (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {recipe.prepMinutes ?? 0} min prép.
                    {recipe.cookMinutes
                      ? ` · ${recipe.cookMinutes} min cuisson`
                      : ""}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
            <Link
              href={`${basePath}/${recipe.slug}/edit`}
              className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
            >
              <Pencil className="h-4 w-4" />
              Modifier
            </Link>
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

      <RecipeDetail recipe={recipe} />

      {/* ── NOUVEAU : rattachement au référentiel ── */}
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
        <p className="mb-4 text-xs text-muted-foreground">
          Rattachez chaque ingrédient à un ingrédient du référentiel pour
          hériter de ses allergènes, ou détachez-le pour le rendre libre. Si
          l&apos;ingrédient n&apos;existe pas encore, créez-le à la volée — il
          sera immédiatement disponible pour toutes vos recettes.
        </p>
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
