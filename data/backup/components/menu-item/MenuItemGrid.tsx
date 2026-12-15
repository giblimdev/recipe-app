/*
path :           components/menu-item/MenuItemGrid.tsx
tag :            ["menu-item", "grid", "dnd", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue GRILLE des articles d'une catégorie. Wrap SortableGrid.

userStories :    ["*en tant qu'utilisateur je veux voir mes articles en grille"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { SortableGrid } from "@/components/dnd/SortableGrid";
import { MenuItemCard } from "@/components/menu-item/MenuItemCard";
import type { MenuItemRow } from "@/lib/menu-item/types";

export type MenuItemGridProps = {
  items: MenuItemRow[];
  onReorder: (next: MenuItemRow[]) => void | Promise<void>;
  onEdit: (item: MenuItemRow) => void;
  onDelete: (item: MenuItemRow) => void;
};

export function MenuItemGrid({
  items,
  onReorder,
  onEdit,
  onDelete,
}: MenuItemGridProps) {
  const handleInternalReorder = (activeId: string, overId: string) => {
    const oldIdx = items.findIndex((c) => c.id === activeId);
    const newIdx = items.findIndex((c) => c.id === overId);
    if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return;
    const next = [...items];
    const [moved] = next.splice(oldIdx, 1);
    next.splice(newIdx, 0, moved);
    return onReorder(next);
  };

  return (
    <SortableGrid
      items={items}
      onReorder={handleInternalReorder}
      renderItem={(item: MenuItemRow) => (
        <MenuItemCard item={item} onEdit={onEdit} onDelete={onDelete} />
      )}
    />
  );
}