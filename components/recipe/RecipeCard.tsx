/*
path :           components/recipe/RecipeCard.tsx
tag :            ["recipe", "card", "client", "accent", "blue"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Carte compacte d'une recette. Surface colorée via
                 CardSurface tone="blue" (aligné sur WorkspaceDetailView →
                 Recettes). Design hiérarchisé :
                 - Header : titre (truncate) + status badge (top-right).
                 - Description (2 lignes max) en muted.
                 - Méta-row compacte : difficulté (chip coloré), catégorie
                   (chip neutre), catégories recette (chips neutres).
                 - Footer meta : durée totale (icône Clock) + portions
                   (icône Users) — gris discret.
                 - Actions : Voir / Modifier / Supprimer alignées à droite.
                 Le hover est fourni par CardSurface quand un `href` est
                 passé — ici on reste en `<div>` (non-interactif) car les
                 actions sont gérées par les boutons.

                 Améliorations vs version précédente :
                 - CardSurface tone="blue" (bordure gauche colorée) ;
                 - difficulté affichée avec un chip coloré sémantique
                   (Facile=emerald, Moyen=amber, Difficile=rose) ;
                 - catégories recette limitées à 3 + badge "+N" si plus ;
                 - footer meta séparé du corps par une bordure pointillée ;
                 - icônes d'action avec aria-labels cohérents ;
                 - `min-w-0` sur le conteneur titre pour bien tronquer.

flow :           recipe → rendu structuré (header / meta / footer / actions).

ecosystem :      Recipe = [...]
relatedFiles :   ["@/components/shared/AccentCard.tsx", "@/lib/recipe/types.ts"]
imports :        ["next/link", "lucide-react", "@/components/ui/button", "@/components/ui/badge", "@/components/shared/AccentCard", "@/lib/recipe/types"]
exports :        ["RecipeCard", "RecipeCardProps"]
useBy :          ["@/components/recipe/RecipeGrid.tsx"]

userStories :    ["*en tant qu'utilisateur je veux voir une carte compacte et lisible de ma recette"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import Link from "next/link";
import { Pencil, Trash2, ExternalLink, Clock, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CardSurface } from "@/components/shared/AccentCard";
import type { RecipeRow } from "@/lib/recipe/types";

export type RecipeCardProps = {
  workspaceId: string;
  recipe: RecipeRow;
  onEdit: (recipe: RecipeRow) => void;
  onDelete: (recipe: RecipeRow) => void;
};

function totalMinutes(r: RecipeRow): number | null {
  if (r.prepMinutes === null && r.cookMinutes === null) return null;
  return (r.prepMinutes ?? 0) + (r.cookMinutes ?? 0);
}

function formatDuration(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h}h` : `${h}h${m.toString().padStart(2, "0")}`;
}

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "Brouillon",
  PUBLISHED: "Publiée",
  ARCHIVED: "Archivée",
};

const DIFFICULTY_LABEL: Record<string, string> = {
  EASY: "Facile",
  MEDIUM: "Moyen",
  HARD: "Difficile",
};

const DIFFICULTY_TONE: Record<string, string> = {
  EASY:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300",
  MEDIUM:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300",
  HARD:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300",
};

const MAX_CATEGORY_CHIPS = 3;

export function RecipeCard({
  workspaceId,
  recipe,
  onEdit,
  onDelete,
}: RecipeCardProps) {
  const total = totalMinutes(recipe);
  const visibleCategories = recipe.RecipeCategories.slice(
    0,
    MAX_CATEGORY_CHIPS,
  );
  const extraCategories =
    recipe.RecipeCategories.length - visibleCategories.length;

  return (
    <CardSurface tone="blue" className="flex h-full flex-col gap-3 p-4">
      {/* Header : titre + status */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold leading-tight">
            {recipe.title}
          </h3>
          {recipe.description && (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
              {recipe.description}
            </p>
          )}
        </div>
        <Badge
          variant={
            recipe.status === "PUBLISHED"
              ? "default"
              : recipe.status === "ARCHIVED"
                ? "secondary"
                : "outline"
          }
          className="shrink-0"
        >
          {STATUS_LABEL[recipe.status]}
        </Badge>
      </div>

      {/* Chips : difficulté + catégories */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${
            DIFFICULTY_TONE[recipe.difficulty] ??
            "border-border bg-muted text-muted-foreground"
          }`}
        >
          {DIFFICULTY_LABEL[recipe.difficulty]}
        </span>
        {recipe.category && (
          <Badge variant="secondary" className="text-xs">
            {recipe.category}
          </Badge>
        )}
        {visibleCategories.map((cat) => (
          <Badge key={cat} variant="outline" className="text-xs">
            {cat}
          </Badge>
        ))}
        {extraCategories > 0 && (
          <Badge variant="outline" className="text-xs">
            +{extraCategories}
          </Badge>
        )}
      </div>

      {/* Footer meta : durée + portions */}
      {(total !== null || recipe.servings !== null) && (
        <div className="flex flex-wrap gap-3 border-t border-dashed pt-2 text-xs text-muted-foreground">
          {total !== null && (
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3" aria-hidden="true" />
              {formatDuration(total)}
            </span>
          )}
          {recipe.servings !== null && (
            <span className="inline-flex items-center gap-1">
              <Users className="size-3" aria-hidden="true" />
              {recipe.servings} portion{recipe.servings > 1 ? "s" : ""}
            </span>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="mt-auto flex items-center justify-end gap-1">
        <Link
          href={`/business/workspaces/${workspaceId}/recipes/${recipe.recipeid}`}
          aria-label={`Voir ${recipe.title}`}
          className="inline-flex size-11 items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ExternalLink className="size-4" aria-hidden="true" />
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11"
          onClick={() => onEdit(recipe)}
          aria-label={`Modifier ${recipe.title}`}
        >
          <Pencil className="size-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11 text-destructive hover:text-destructive"
          onClick={() => onDelete(recipe)}
          aria-label={`Supprimer ${recipe.title}`}
        >
          <Trash2 className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </CardSurface>
  );
}