/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/page.tsx
tag :            ["page", "recipe", "list", "filters", "pagination", "server"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page liste des recettes. Server component qui résout le
                 contexte (auth + workspace + team via resolveRecipeContext),
                 parse les searchParams en RecipeListFilters, appelle
                 listRecipes, puis rend RecipeFilters + grille de RecipeCard +
                 pagination + état vide + CTA « Nouvelle recette ». Toute la
                 logique métier est déléguée aux services : la page ne fait
                 qu'orchestrer. Tous les CTA/paginations qui naviguent sont
                 des <Link> stylés avec buttonVariants (pas <Button>) :
                 sémantique de lien préservée, préchargement Next.js actif,
                 pas d'avertissement Base UI nativeButton.

flow:            params + searchParams → resolveRecipeContext → parseFilters →
                 listRecipes → rendu conditionnel (vide / liste / pagination).

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-card.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-filters.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/empty-state.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service.ts"]
imports:         ["next/link",
                  "@/components/ui/button",
                  "@/lib/constants",
                  "@/lib/utils",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-card",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-filters",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/empty-state",
                  "@/lib/generated/prisma/client",
                  "@/types/recipe"]
exports:         ["default"]
useBy:           []

userStories:     ["*en tant qu'utilisateur je veux lister, filtrer et paginer mes recettes"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DIFFICULTIES, RECIPE_STATUSES } from "@/lib/constants";
import { resolveRecipeContext } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe";
import { listRecipes } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service";
import { RecipeCard } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-card";
import { RecipeFilters } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-filters";
import { EmptyState } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/empty-state";
import type { Difficulty, RecipeStatus } from "@/lib/generated/prisma/client";
import type { RecipeListFilters } from "@/types/recipe";

type PageProps = {
  params: Promise<{ wslug: string; tslug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function single(value: string | string[] | undefined): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0];
  return undefined;
}

function parseFilters(
  raw: Record<string, string | string[] | undefined>,
): RecipeListFilters {
  const page = Math.max(1, Number(single(raw.page)) || 1);
  const pageSize = Math.min(
    Math.max(1, Number(single(raw.pageSize)) || 12),
    100,
  );
  const sortByRaw = single(raw.sortBy);
  const sortBy: RecipeListFilters["sortBy"] =
    sortByRaw === "title" || sortByRaw === "createdAt"
      ? sortByRaw
      : "updatedAt";
  const sortDir: RecipeListFilters["sortDir"] =
    single(raw.sortDir) === "asc" ? "asc" : "desc";

  const statusRaw = single(raw.status);
  const status =
    statusRaw && (RECIPE_STATUSES as readonly string[]).includes(statusRaw)
      ? (statusRaw as RecipeStatus)
      : undefined;

  const difficultyRaw = single(raw.difficulty);
  const difficulty =
    difficultyRaw && (DIFFICULTIES as readonly string[]).includes(difficultyRaw)
      ? (difficultyRaw as Difficulty)
      : undefined;

  return {
    search: single(raw.search),
    status,
    difficulty,
    category: single(raw.category),
    cuisine: single(raw.cuisine),
    page,
    pageSize,
    sortBy,
    sortDir,
  };
}

function buildPageUrl(
  basePath: string,
  searchParams: Record<string, string | string[] | undefined>,
  page: number,
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (key === "page") continue;
    if (typeof value === "string") params.set(key, value);
    else if (Array.isArray(value) && value[0]) params.set(key, value[0]);
  }
  params.set("page", String(page));
  return `${basePath}?${params.toString()}`;
}

export default async function RecipeListPage({
  params,
  searchParams,
}: PageProps) {
  const { wslug, tslug } = await params;
  const rawSearch = await searchParams;

  const context = await resolveRecipeContext(wslug, tslug);
  const filters = parseFilters(rawSearch);
  const result = await listRecipes({ context, filters });

  const basePath = `/business/workspace/${wslug}/teams/${tslug}/recipe`;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Recettes</h1>
          <p className="text-sm text-muted-foreground">
            {result.total} recette{result.total > 1 ? "s" : ""}
          </p>
        </div>
        <Link href={`${basePath}/new`} className={cn(buttonVariants())}>
          Nouvelle recette
        </Link>
      </header>

      <RecipeFilters />

      {result.items.length === 0 ? (
        <EmptyState
          title="Aucune recette"
          description={
            Object.keys(rawSearch).length > 0
              ? "Aucune recette ne correspond à vos filtres."
              : "Commencez par créer votre première recette."
          }
          action={
            <Link href={`${basePath}/new`} className={cn(buttonVariants())}>
              Créer une recette
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {result.items.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                href={`${basePath}/${recipe.slug}`}
              />
            ))}
          </div>

          {result.totalPages > 1 && (
            <nav
              className="flex items-center justify-center gap-2"
              aria-label="Pagination"
            >
              {result.page > 1 ? (
                <Link
                  href={buildPageUrl(basePath, rawSearch, result.page - 1)}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                  )}
                >
                  ← Précédent
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "pointer-events-none opacity-50",
                  )}
                >
                  ← Précédent
                </span>
              )}
              <span className="text-sm text-muted-foreground">
                Page {result.page} sur {result.totalPages}
              </span>
              {result.page < result.totalPages ? (
                <Link
                  href={buildPageUrl(basePath, rawSearch, result.page + 1)}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                  )}
                >
                  Suivant →
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "pointer-events-none opacity-50",
                  )}
                >
                  Suivant →
                </span>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
