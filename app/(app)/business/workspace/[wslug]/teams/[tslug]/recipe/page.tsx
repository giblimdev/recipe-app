/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/page.tsx
tag :            ["page", "recipe", "list", "filters", "pagination", "server", "blocking-route"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page liste des recettes. Page authentifiée et team-scoped :
                 resolveRecipeContext dépend de la session Better Auth, qui
                 n'est pas une donnée prérendable. `export const instant =
                 false` déclare la route comme blocking. Rendu retravaillé :
                 hero gradient avec icône ChefHat, cartes statistiques
                 colorées (total, publiées, brouillons, difficulté), grille
                 de cartes, empty state illustré, pagination avec
                 aria-current. Les CTA et la pagination qui naviguent sont
                 des <Link> stylés avec buttonVariants.

flow:            params + searchParams → resolveRecipeContext (auth) →
                 parseFilters → listRecipes → rendu conditionnel (vide /
                 liste / pagination).

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-card.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-filters.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/empty-state.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service.ts"]
imports:         ["next/link",
                  "lucide-react",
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
exports:         ["default", "instant"]
useBy:           []

userStories:     ["*en tant qu'utilisateur je veux lister, filtrer et paginer mes recettes"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

// Cette page dépend de la session Better Auth (non prérendable).
export const instant = false;

import Link from "next/link";
import {
  ChefHat,
  FileText,
  Filter,
  Plus,
  Sparkles,
  Archive,
  CheckCircle2,
} from "lucide-react";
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

// ─────────────────────────────────────────────────────────────────────────────
// Helpers (inchangés)
// ─────────────────────────────────────────────────────────────────────────────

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

// ─────────────────────────────────────────────────────────────────────────────
// Stat tile (même style que la page team)
// ─────────────────────────────────────────────────────────────────────────────

type StatTone = "violet" | "emerald" | "amber" | "rose";

const STAT_TONES: Record<StatTone, { icon: string; ring: string }> = {
  violet: {
    icon: "bg-violet-500/10 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400",
    ring: "group-hover:ring-violet-500/20",
  },
  emerald: {
    icon: "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
    ring: "group-hover:ring-emerald-500/20",
  },
  amber: {
    icon: "bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
    ring: "group-hover:ring-amber-500/20",
  },
  rose: {
    icon: "bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400",
    ring: "group-hover:ring-rose-500/20",
  },
};

type StatTileProps = {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  tone: StatTone;
};

function StatTile({ icon: Icon, label, value, tone }: StatTileProps) {
  const palette = STAT_TONES[tone];
  return (
    <div
      className={cn(
        "group relative flex items-center gap-3 overflow-hidden rounded-xl border bg-card p-4 shadow-sm transition-all",
        "hover:-translate-y-0.5 hover:shadow-md hover:ring-1",
        palette.ring,
      )}
    >
      <div
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg",
          palette.icon,
        )}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="text-2xl font-bold tabular-nums leading-tight">{value}</p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────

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
  const hasFilters = Object.keys(rawSearch).length > 0;

  // Compteurs visuels (dérivés de la page courante, pas du total global —
  // suffisant pour donner du contexte visuel à l'utilisateur).
  const publishedCount = result.items.filter(
    (r) => r.status === "PUBLISHED",
  ).length;
  const draftCount = result.items.filter((r) => r.status === "DRAFT").length;
  const archivedCount = result.items.filter(
    (r) => r.status === "ARCHIVED",
  ).length;

  return (
    <div className="m-8 flex flex-col gap-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-violet-500/5 via-background to-amber-500/10 p-6 shadow-sm sm:p-8">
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
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Recettes
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {result.total} recette{result.total > 1 ? "s" : ""} au total
                {result.totalPages > 1
                  ? ` · page ${result.page} sur ${result.totalPages}`
                  : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
            <Link
              href={`${basePath}/new`}
              className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
            >
              <Plus className="h-4 w-4" />
              Nouvelle recette
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      {result.items.length > 0 && (
        <section
          aria-label="Répartition de la page courante"
          className="grid grid-cols-2 gap-3 sm:grid-cols-3"
        >
          <StatTile
            icon={CheckCircle2}
            label="Publiées"
            value={publishedCount}
            tone="emerald"
          />
          <StatTile
            icon={FileText}
            label="Brouillons"
            value={draftCount}
            tone="amber"
          />
          <StatTile
            icon={Archive}
            label="Archivées"
            value={archivedCount}
            tone="rose"
          />
        </section>
      )}

      {/* Filtres */}
      <section aria-label="Filtres">
        <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          <Filter className="h-3.5 w-3.5" />
          <span>Filtres</span>
        </div>
        <RecipeFilters />
      </section>

      {/* Contenu */}
      {result.items.length === 0 ? (
        <section aria-label="État vide">
          <EmptyState
            title={hasFilters ? "Aucun résultat" : "Aucune recette"}
            description={
              hasFilters
                ? "Aucune recette ne correspond à vos filtres. Essayez de les assouplir."
                : "Commencez par créer votre première recette."
            }
            action={
              hasFilters ? undefined : (
                <Link
                  href={`${basePath}/new`}
                  className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
                >
                  <Sparkles className="h-4 w-4" />
                  Créer une recette
                </Link>
              )
            }
          />
        </section>
      ) : (
        <>
          <section
            aria-label="Liste des recettes"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {result.items.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                href={`${basePath}/${recipe.slug}`}
              />
            ))}
          </section>

          {result.totalPages > 1 && (
            <nav
              className="flex flex-wrap items-center justify-center gap-2 border-t pt-6"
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

              <span className="px-2 text-sm text-muted-foreground tabular-nums">
                Page{" "}
                <span className="font-semibold text-foreground">
                  {result.page}
                </span>{" "}
                sur{" "}
                <span className="font-semibold text-foreground">
                  {result.totalPages}
                </span>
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
