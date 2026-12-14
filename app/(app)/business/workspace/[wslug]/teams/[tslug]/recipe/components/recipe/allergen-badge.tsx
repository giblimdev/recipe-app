/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/allergen-badge.tsx
tag :            ["component", "recipe", "allergen", "badge", "inco", "server"]
projectId:       <UltimateBaseApp>
type:            component
generic:         true

role:            Pastille d'allergène lisible (emoji + nom + tooltip description).
                 Consomme directement AllergenEntry produit par
                 aggregateAllergens() afin d'éviter toute requête au moment du
                 rendu. Deux variantes : "inco" (couleur ambre, emoji fourni) et
                 "extra" (couleur neutre, pas d'emoji) — décidée automatiquement
                 par la présence de `entry.code`. Le nom est toujours affiché en
                 texte (l'emoji n'est jamais seul — accessibilité).

flow:            <AllergenBadge entry={entry} /> → span avec role="status"
                 aria-label={entry.name + " — " + description éventuelle}.

ecosystem:       Recipe = [ (même tableau que image-upload.tsx) ]
relatedFiles:    ["@/lib/constants.ts",
                  "@/types/recipe/index.ts"]
imports:         ["@/lib/utils",
                  "@/types/recipe"]
exports:         ["AllergenBadge",
                  "AllergenBadgeList",
                  "AllergenBadgeProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-card.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-detail.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx"]

userStories:     ["*en tant qu'utilisateur allergique je veux repérer immédiatement les allergènes présents dans une recette"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { cn } from "@/lib/utils";
import type { AllergenEntry } from "@/types/recipe";

export type AllergenBadgeProps = {
  entry: AllergenEntry;
  size?: "sm" | "md";
  className?: string;
};

export function AllergenBadge({
  entry,
  size = "md",
  className,
}: AllergenBadgeProps) {
  const isInco = entry.code != null;
  const label = entry.description
    ? `${entry.name} — ${entry.description}`
    : entry.name;

  return (
    <span
      role="status"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border font-medium",
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-sm",
        isInco
          ? "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100"
          : "border-border bg-muted text-muted-foreground",
        className,
      )}
    >
      {entry.emoji && (
        <span aria-hidden="true" className="leading-none">
          {entry.emoji}
        </span>
      )}
      <span className="truncate">{entry.name}</span>
    </span>
  );
}

export function AllergenBadgeList({
  entries,
  size = "md",
  emptyLabel = "Aucun allergène",
  className,
}: {
  entries: AllergenEntry[];
  size?: "sm" | "md";
  emptyLabel?: string;
  className?: string;
}) {
  if (entries.length === 0) {
    return (
      <span className="text-xs text-muted-foreground">{emptyLabel}</span>
    );
  }

  return (
    <ul
      className={cn("flex flex-wrap gap-1.5", className)}
      aria-label="Allergènes de la recette"
    >
      {entries.map((entry) => (
        <li key={entry.name}>
          <AllergenBadge entry={entry} size={size} />
        </li>
      ))}
    </ul>
  );
}