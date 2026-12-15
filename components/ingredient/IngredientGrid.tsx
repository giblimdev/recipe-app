/*
path :           components/ingredient/IngredientGrid.tsx
tag :            ["ingredient", "grid", "dnd", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue GRILLE des ingrédients avec DnD. Wrap SortableGrid,
                 renderItem → IngredientCard.

flow :           props ingredients → SortableGrid → adapter onReorder →
                 IngredientCard pour chaque item.

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/components/dnd/SortableGrid.tsx", "@/components/ingredient/IngredientCard.tsx"]
imports :        ["@/components/dnd/SortableGrid", "@/components/ingredient/IngredientCard", "@/lib/ingredient/types"]
exports :        ["IngredientGrid"]
useBy :          ["@/components/ingredient/IngredientsView.tsx"]

userStories :    ["*en tant qu'utilisateur je veux réordonner mes ingrédients par drag&drop en vue grille"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { SortableGrid } from "@/components/dnd/SortableGrid";
import { IngredientCard } from "@/components/ingredient/IngredientCard";
import type { IngredientRow } from "@/lib/ingredient/types";

export type IngredientGridProps = {
  workspaceId: string;
  ingredients: IngredientRow[];
  onReorder: (next: IngredientRow[]) => void | Promise<void>;
  onEdit: (ingredient: IngredientRow) => void;
  onDelete: (ingredient: IngredientRow) => void;
};

export function IngredientGrid({
  workspaceId,
  ingredients,
  onReorder,
  onEdit,
  onDelete,
}: IngredientGridProps) {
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
    <SortableGrid
      items={ingredients}
      onReorder={handleInternalReorder}
      renderItem={(ingredient: IngredientRow) => (
        <IngredientCard
          workspaceId={workspaceId}
          ingredient={ingredient}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )}
    />
  );
}