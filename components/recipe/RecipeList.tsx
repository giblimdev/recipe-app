/*
path :           components/recipe/RecipeList.tsx
tag :            ["recipe", "list", "dnd", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue LISTE des recettes avec DnD. Wrap SortableList.

                 ⚠️ SortableList exige SortableItemMeta[] (champ `id`
                 obligatoire). RecipeRow n'a que `recipeid`.
                 On transforme : items = recipes.map(r => ({ ...r, id: r.recipeid })).
                 Le composant DnD opère sur ces items. activeId/overId
                 reçus sont donc des `recipeid` → le handleInternalReorder
                 continue de fonctionner avec recipes.findIndex(r => r.recipeid === activeId).

userStories :    ["*en tant qu'utilisateur je veux réordonner mes recettes par drag&drop"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import Link from "next/link";
import { Pencil, Trash2, ExternalLink, Clock, Users } from "lucide-react";
import { SortableList } from "@/components/dnd/SortableList";
import { DragHandle } from "@/components/dnd/DragHandle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { RecipeRow } from "@/lib/recipe/types";

type RecipeWithId = RecipeRow & { id: string };

export type RecipeListProps = {
  workspaceId: string;
  recipes: RecipeRow[];
  onReorder: (next: RecipeRow[]) => void | Promise<void>;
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

export function RecipeList({
  workspaceId,
  recipes,
  onReorder,
  onEdit,
  onDelete,
}: RecipeListProps) {
  // Ajoute `id` (= recipeid) pour satisfaire SortableItemMeta.
  const items: RecipeWithId[] = recipes.map((r) => ({ ...r, id: r.recipeid }));

  const handleInternalReorder = (activeId: string, overId: string) => {
    const oldIdx = recipes.findIndex((c) => c.recipeid === activeId);
    const newIdx = recipes.findIndex((c) => c.recipeid === overId);
    if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return;

    const next = [...recipes];
    const [moved] = next.splice(oldIdx, 1);
    next.splice(newIdx, 0, moved);

    return onReorder(next);
  };

  return (
    <SortableList
      items={items}
      onReorder={handleInternalReorder}
      renderItem={(recipe: RecipeWithId) => {
        const total = totalMinutes(recipe);
        return (
          <div className="flex items-center gap-3 rounded-md border p-3">
            <DragHandle ariaLabel={`Réordonner ${recipe.title}`} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate font-medium">{recipe.title}</span>
                <Badge variant="secondary" className="shrink-0 text-xs">
                  {recipe.difficulty}
                </Badge>
              </div>
              {recipe.description && (
                <p className="truncate text-xs text-muted-foreground">
                  {recipe.description}
                </p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
              {total !== null && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {formatDuration(total)}
                </span>
              )}
              {recipe.servings !== null && (
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3 w-3" /> {recipe.servings}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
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
      }}
    />
  );
}