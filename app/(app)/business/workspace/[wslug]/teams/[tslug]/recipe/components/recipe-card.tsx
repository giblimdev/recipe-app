/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-card.tsx
tag :            ["component", "recipe", "card", "list", "server"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Carte recette pour la liste. Server component pur — reçoit
                 une projection RecipeCardData déjà calculée (coût, allergènes)
                 et n'appelle aucune fonction métier. Affiche image (avec
                 fallback dégradé), titre, temps, difficulté, statut, coût par
                 portion et badges allergènes INCO. Link enveloppe toute la
                 carte pour une zone cliquable accessible.

flow:            RecipeCardData → map allergenCodes → INCO_ALLERGENS lookup →
                 <Link><Card>…</Card></Link>. Aucun état, aucun hook.

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/components/ui/card.tsx",
                  "@/lib/constants.ts",
                  "@/types/recipe/index.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/allergen-badge.tsx"]
imports:         ["next/link",
                  "@/components/ui/card",
                  "@/lib/utils",
                  "@/lib/constants",
                  "@/types/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/allergen-badge"]
exports:         ["RecipeCard", "RecipeCardProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux parcourir mes recettes d'un coup d'œil avec coût et allergènes"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { DIFFICULTY_META, INCO_ALLERGENS, RECIPE_STATUS_META } from "@/lib/constants";
import type { RecipeCardData } from "@/types/recipe";
import { AllergenBadgeList } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/allergen-badge";

export type RecipeCardProps = {
  recipe: RecipeCardData;
  href: string;
  className?: string;
};

function formatMinutes(min: number | null): string | null {
  if (min == null || min <= 0) return null;
  if (min < 60) return `${min} min`;
  const hours = Math.floor(min / 60);
  const rest = min % 60;
  return rest === 0 ? `${hours} h` : `${hours} h ${String(rest).padStart(2, "0")}`;
}

function formatCurrency(value: number | null): string | null {
  if (value == null) return null;
  return value.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
}

export function RecipeCard({ recipe, href, className }: RecipeCardProps) {
  const prep = formatMinutes(recipe.prepMinutes);
  const cook = formatMinutes(recipe.cookMinutes);
  const total = prep || cook ? [prep, cook].filter(Boolean).join(" + ") : null;
  const cost = formatCurrency(recipe.costPerServing);
  const difficulty = DIFFICULTY_META[recipe.difficulty];
  const status = RECIPE_STATUS_META[recipe.status];

  const allergenEntries = recipe.allergenCodes.map((code) => {
    const info = INCO_ALLERGENS.find((entry) => entry.code === code);
    return {
      name: info?.name ?? code,
      code,
      emoji: info?.emoji ?? null,
      description: info?.description ?? null,
    };
  });

  return (
    <Link href={href} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg">
      <Card
        className={cn(
          "group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md",
          className,
        )}
      >
        <div className="relative aspect-video w-full bg-muted">
          {recipe.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={recipe.imageUrl}
              alt=""
              className="h-full w-full object-cover transition-transform group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-muted-foreground/20 text-4xl">
              🍽️
            </div>
          )}

          {recipe.status !== "PUBLISHED" && (
            <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-xs font-medium text-foreground shadow-sm">
              {status.label}
            </span>
          )}
        </div>

        <CardHeader className="gap-1 pb-2">
          <h3 className="line-clamp-2 text-base font-semibold leading-snug">
            {recipe.title}
          </h3>
          {(recipe.category || recipe.cuisine) && (
            <p className="text-xs text-muted-foreground">
              {[recipe.category, recipe.cuisine].filter(Boolean).join(" · ")}
            </p>
          )}
        </CardHeader>

        <CardContent className="mt-auto flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {total && <span aria-label="Temps">⏱ {total}</span>}
            <span aria-label="Difficulté">🎯 {difficulty.label}</span>
            {cost && <span aria-label="Coût par portion">💰 {cost} / pers.</span>}
          </div>

          <AllergenBadgeList
            entries={allergenEntries}
            size="sm"
            emptyLabel="Aucun allergène INCO"
          />
        </CardContent>
      </Card>
    </Link>
  );
}