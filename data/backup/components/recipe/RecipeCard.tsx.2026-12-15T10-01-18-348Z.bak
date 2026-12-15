/*
path :           components/recipe/RecipeCard.tsx
tag :            ["recipe", "card", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Carte compacte d'une recette : nom, difficulté badge,
                 temps total, portions, statut badge, actions.

userStories :    ["*en tant qu'utilisateur je veux voir une carte compacte de ma recette"]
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

export function RecipeCard({
  workspaceId,
  recipe,
  onEdit,
  onDelete,
}: RecipeCardProps) {
  const total = totalMinutes(recipe);

  return (
    <div className="flex h-full flex-col gap-3 rounded-lg border p-4">
      <div>
        <div className="flex items-start justify-between gap-2">
          <span className="truncate font-medium">{recipe.title}</span>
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
        {recipe.description && (
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
            {recipe.description}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-1">
        <Badge variant="secondary" className="text-xs">
          {DIFFICULTY_LABEL[recipe.difficulty]}
        </Badge>
        {recipe.category && (
          <Badge variant="outline" className="text-xs">
            {recipe.category}
          </Badge>
        )}
        {recipe.RecipeCategories.map((cat) => (
          <Badge key={cat} variant="outline" className="text-xs">
            {cat}
          </Badge>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        {total !== null && (
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" /> {formatDuration(total)}
          </span>
        )}
        {recipe.servings !== null && (
          <span className="inline-flex items-center gap-1">
            <Users className="h-3 w-3" /> {recipe.servings} portion(s)
          </span>
        )}
      </div>

      <div className="mt-auto flex items-center justify-end gap-1">
        <Link
          href={`/business/workspaces/${workspaceId}/recipes/${recipe.recipeid}`}
          aria-label={`Voir ${recipe.title}`}
          className="inline-flex h-11 w-11 items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ExternalLink className="h-4 w-4" />
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-11 w-11"
          onClick={() => onEdit(recipe)}
          aria-label={`Modifier ${recipe.title}`}
        >
          <Pencil className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-11 w-11 text-destructive"
          onClick={() => onDelete(recipe)}
          aria-label={`Supprimer ${recipe.title}`}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}