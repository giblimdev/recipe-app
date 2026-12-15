/*
path :           components/recipe/RecipeGrid.tsx
tag :            ["recipe", "grid", "dnd", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue GRILLE des recettes. Wrap SortableGrid.

                 ⚠️ Même contrainte SortableItemMeta que RecipeList :
                 transformation items = recipes.map(r => ({ ...r, id: r.recipeid })).

userStories :    ["*en tant qu'utilisateur je veux réordonner mes recettes par drag&drop en grille"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { SortableGrid } from "@/components/dnd/SortableGrid";
import { RecipeCard } from "@/components/recipe/RecipeCard";
import type { RecipeRow } from "@/lib/recipe/types";

type RecipeWithId = RecipeRow & { id: string };

export type RecipeGridProps = {
  workspaceId: string;
  recipes: RecipeRow[];
  onReorder: (next: RecipeRow[]) => void | Promise<void>;
  onEdit: (recipe: RecipeRow) => void;
  onDelete: (recipe: RecipeRow) => void;
};

export function RecipeGrid({
  workspaceId,
  recipes,
  onReorder,
  onEdit,
  onDelete,
}: RecipeGridProps) {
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
    <SortableGrid
      items={items}
      onReorder={handleInternalReorder}
      renderItem={(recipe: RecipeWithId) => (
        <RecipeCard
          workspaceId={workspaceId}
          recipe={recipe}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )}
    />
  );
}