/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-detail.tsx
tag :            ["component", "recipe", "detail", "read", "server"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Vue lecture d'une recette. Server component pur : reçoit
                 RecipeFull et applique computeCost + aggregateAllergens en
                 local. Affiche hero (image, titre, méta), badges allergènes,
                 ingrédients (avec unit-badge), étapes numérotées et
                 RecipeCostSummary. Aucun hook, aucune action.

flow:            RecipeFull → computeCost + aggregateAllergens → rendu
                 sémantique (<article>, <section>, <ol>) responsive.

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/lib/utils/units.ts",
                  "@/lib/constants.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/cost.service.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/allergen.service.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/unit-badge.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/allergen-badge.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-cost-summary.tsx"]
imports:         ["@/lib/utils",
                  "@/lib/constants",
                  "@/lib/utils/units", 
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/cost.service",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/allergen.service",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/unit-badge",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/allergen-badge",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-cost-summary"]
exports:         ["RecipeDetail", "RecipeDetailProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/[rslug]/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux lire une recette avec tous ses détails sans recharger des données inutiles"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { cn } from "@/lib/utils";
import { DIFFICULTY_META, RECIPE_STATUS_META } from "@/lib/constants";
import { formatQuantity } from "@/lib/utils/units";
import { computeCost } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/cost.service";
import { aggregateAllergens } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/allergen.service";
import type { RecipeFull } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service";
import { UnitBadge } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/unit-badge";
import { AllergenBadgeList } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/allergen-badge";
import { RecipeCostSummary } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-cost-summary";

export type RecipeDetailProps = {
  recipe: RecipeFull;
  className?: string;
};

function formatMinutes(min: number | null): string | null {
  if (min == null || min <= 0) return null;
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, "0")}`;
}

export function RecipeDetail({ recipe, className }: RecipeDetailProps) {
  const cost = computeCost(recipe);
  const allergens = aggregateAllergens(recipe);
  const difficulty = DIFFICULTY_META[recipe.difficulty];
  const status = RECIPE_STATUS_META[recipe.status];

  const prep = formatMinutes(recipe.prepMinutes);
  const cook = formatMinutes(recipe.cookMinutes);
  const totalDuration = [prep, cook].filter(Boolean).join(" + ") || null;

  return (
    <article className={cn("flex flex-col gap-8", className)}>
      <header className="flex flex-col gap-4">
        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
          {recipe.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={recipe.imageUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-muted-foreground/20 text-6xl">
              🍽️
            </div>
          )}
          {recipe.status !== "PUBLISHED" && (
            <span className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-xs font-medium shadow-sm">
              {status.label}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold leading-tight sm:text-3xl">
            {recipe.title}
          </h1>
          {recipe.description && (
            <p className="max-w-3xl text-sm text-muted-foreground sm:text-base">
              {recipe.description}
            </p>
          )}

          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {totalDuration && <li>⏱ {totalDuration}</li>}
            {recipe.servings != null && <li>🍽 {recipe.servings} portions</li>}
            <li>🎯 {difficulty.label}</li>
            {recipe.category && <li>📂 {recipe.category}</li>}
            {recipe.cuisine && <li>🌍 {recipe.cuisine}</li>}
          </ul>

          <AllergenBadgeList
            entries={allergens.all}
            emptyLabel="Aucun allergène INCO"
          />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <section
          aria-labelledby="ingredients-heading"
          className="lg:col-span-1"
        >
          <h2 id="ingredients-heading" className="mb-3 text-lg font-semibold">
            Ingrédients
          </h2>
          {recipe.ingredients.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun ingrédient.</p>
          ) : (
            <ul className="flex flex-col divide-y rounded-lg border">
              {recipe.ingredients.map((ri) => (
                <li
                  key={ri.id}
                  className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
                >
                  <div className="flex flex-col">
                    <span className="font-medium">{ri.name}</span>
                    {ri.ingredientId == null && (
                      <span className="text-[11px] text-amber-700">
                        Copie libre · prix non calculé
                      </span>
                    )}
                  </div>
                  {ri.quantity != null && ri.unit != null ? (
                    <UnitBadge unit={ri.unit} quantity={Number(ri.quantity)} />
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="steps-heading" className="lg:col-span-2">
          <h2 id="steps-heading" className="mb-3 text-lg font-semibold">
            Étapes
          </h2>
          {recipe.steps.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune étape.</p>
          ) : (
            <ol className="flex flex-col gap-4">
              {recipe.steps.map((step, index) => (
                <li key={step.id} className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                    {index + 1}
                  </span>
                  <div className="flex flex-col gap-1">
                    <p className="whitespace-pre-line text-sm leading-relaxed">
                      {step.instruction}
                    </p>
                    {step.durationMin != null && (
                      <span className="text-xs text-muted-foreground">
                        ⏱ {formatMinutes(step.durationMin)}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <section aria-labelledby="cost-heading">
        <h2 id="cost-heading" className="mb-3 text-lg font-semibold">
          Coût de la recette
        </h2>
        <RecipeCostSummary breakdown={cost} />
      </section>
    </article>
  );
}
