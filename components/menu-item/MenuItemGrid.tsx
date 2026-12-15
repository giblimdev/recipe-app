/*
path :           components/menu-item/MenuItemGrid.tsx
tag :            ["menu-item", "grid", "dnd", "client", "admin"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Grille DnD des articles d'UNE catégorie. Utilise SortableGrid
                 variant="bare" pour laisser MenuItemCard peindre sa propre
                 surface colorée (fond + bordure). Passe `categoryTone` à
                 chaque card pour hériter de la couleur de la catégorie.

flow :           items + categoryTone → SortableGrid bare → MenuItemCard
                 avec tone propagé.

ecosystem :      MenuItem = [...]
relatedFiles :   ["@/components/dnd/SortableGrid.tsx", "@/components/menu-item/MenuItemCard.tsx", "@/lib/menu/category-colors.ts", "@/lib/menu-item/types.ts"]
imports :        ["@/components/dnd/SortableGrid", "@/components/menu-item/MenuItemCard", "@/lib/menu/category-colors", "@/lib/menu-item/types"]
exports :        ["MenuItemGrid", "MenuItemGridProps"]
useBy :          ["@/components/menu/MenuDetailView.tsx"]

userStories :    ["*en tant qu'admin je veux réordonner les articles d'une catégorie par DnD",
                  "*en tant qu'admin je veux que les cards héritent du ton de leur catégorie"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { SortableGrid } from "@/components/dnd/SortableGrid";
import { MenuItemCard } from "@/components/menu-item/MenuItemCard";
import type { CategoryTone } from "@/lib/menu/category-colors";
import type { MenuItemRow } from "@/lib/menu-item/types";

export type MenuItemGridProps = {
  items: MenuItemRow[];
  categoryTone: CategoryTone;
  onReorder: (next: MenuItemRow[]) => void | Promise<void>;
  onEdit: (item: MenuItemRow) => void;
  onDelete: (item: MenuItemRow) => void;
};

export function MenuItemGrid({
  items,
  categoryTone,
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
      variant="bare"
      renderItem={(item: MenuItemRow) => (
        <MenuItemCard
          tone={categoryTone}
          item={item}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )}
    />
  );
}