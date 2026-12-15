/*
path :           components/ingredient/IngredientList.tsx
tag :            ["ingredient", "list", "dnd", "client", "accent", "emerald"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue LISTE (lignes compactes) des ingrédients avec DnD.
                 Wrap SortableList (même pattern que IngredientCategoryList :
                 adapte la signature (activeId, overId) vers un tableau
                 réordonné passé au parent).
                 Chaque ligne utilise CardSurface tone="emerald" (bordure
                 gauche colorée) pour cohérence avec IngredientCard (grille)
                 et l'accent "Ingrédients" de WorkspaceDetailView.

flow :           props ingredients → SortableList → adapter onReorder.
                 Chaque item rendu = CardSurface(emerald) → DragHandle +
                 contenu + prix + actions.

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/components/dnd/SortableList.tsx", "@/components/dnd/DragHandle.tsx", "@/components/shared/AccentCard.tsx", "@/lib/ingredient/types.ts"]
imports :        ["next/link", "lucide-react", "@/components/dnd/SortableList", "@/components/dnd/DragHandle", "@/components/shared/AccentCard", "@/components/ui/button", "@/components/ui/badge", "@/lib/ingredient/types"]
exports :        ["IngredientList"]
useBy :          ["@/components/ingredient/IngredientsView.tsx"]

userStories :    ["*en tant qu'utilisateur je veux réordonner mes ingrédients par drag&drop en vue liste"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import Link from "next/link";
import { Pencil, Trash2, ExternalLink } from "lucide-react";
import { SortableList } from "@/components/dnd/SortableList";
import { DragHandle } from "@/components/dnd/DragHandle";
import { CardSurface } from "@/components/shared/AccentCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { IngredientRow } from "@/lib/ingredient/types";

export type IngredientListProps = {
  workspaceId: string;
  ingredients: IngredientRow[];
  onReorder: (next: IngredientRow[]) => void | Promise<void>;
  onEdit: (ingredient: IngredientRow) => void;
  onDelete: (ingredient: IngredientRow) => void;
};

function formatPrice(v: string) {
  const n = Number(v);
  if (Number.isNaN(n)) return v;
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(n);
}

export function IngredientList({
  workspaceId,
  ingredients,
  onReorder,
  onEdit,
  onDelete,
}: IngredientListProps) {
  const handleInternalReorder = (activeId: string, overId: string) => {
    const oldIdx = ingredients.findIndex((c) => c.id === activeId);
    const newIdx = ingredients.findIndex((c) => c.id === overId);
    if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return;

    const next = [...ingredients];
    const [moved] = next.splice(oldIdx, 1);
    next.splice(newIdx, 0, moved);

    return onReorder(next);
  };

  return (
    <SortableList
      items={ingredients}
      onReorder={handleInternalReorder}
      renderItem={(ingredient: IngredientRow) => (
        <CardSurface
          tone="emerald"
          className="flex items-center gap-3 p-3"
        >
          <DragHandle ariaLabel={`Réordonner ${ingredient.name}`} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate font-medium">{ingredient.name}</span>
              {ingredient.allergens.slice(0, 2).map((a) => (
                <Badge
                  key={a.id}
                  variant="destructive"
                  className="shrink-0 text-xs"
                >
                  {a.name}
                </Badge>
              ))}
              {ingredient.allergens.length > 2 && (
                <Badge variant="destructive" className="shrink-0 text-xs">
                  +{ingredient.allergens.length - 2}
                </Badge>
              )}
            </div>
            {ingredient.description && (
              <p className="truncate text-xs text-muted-foreground">
                {ingredient.description}
              </p>
            )}
            {ingredient.categories.length > 0 && (
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {ingredient.categories.map((c) => c.name).join(" • ")}
              </p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="text-sm font-medium">
              {formatPrice(ingredient.unitPrice)}
              {ingredient.defaultUnit ? (
                <span className="text-xs text-muted-foreground">
                  {" "}/ {ingredient.defaultUnit}
                </span>
              ) : null}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Link
              href={`/business/workspaces/${workspaceId}/ingredients/${ingredient.id}`}
              aria-label={`Voir ${ingredient.name}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <ExternalLink className="h-4 w-4" />
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-11 w-11"
              onClick={() => onEdit(ingredient)}
              aria-label={`Modifier ${ingredient.name}`}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-11 w-11 text-destructive"
              onClick={() => onDelete(ingredient)}
              aria-label={`Supprimer ${ingredient.name}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardSurface>
      )}
    />
  );
}