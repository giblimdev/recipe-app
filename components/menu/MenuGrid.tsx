/*
path :           components/menu/MenuGrid.tsx
tag :            ["menu", "grid", "dnd", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue GRILLE des menus. Wrap SortableGrid.

userStories :    ["*en tant qu'utilisateur je veux réordonner mes menus en grille"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { SortableGrid } from "@/components/dnd/SortableGrid";
import { MenuCard } from "@/components/menu/MenuCard";
import type { MenuRow } from "@/lib/menu/types";

export type MenuGridProps = {
  workspaceId: string;
  teamId: string;
  menus: MenuRow[];
  onReorder: (next: MenuRow[]) => void | Promise<void>;
  onEdit: (menu: MenuRow) => void;
  onDelete: (menu: MenuRow) => void;
};

export function MenuGrid({
  workspaceId,
  teamId,
  menus,
  onReorder,
  onEdit,
  onDelete,
}: MenuGridProps) {
  const handleInternalReorder = (activeId: string, overId: string) => {
    const oldIdx = menus.findIndex((c) => c.id === activeId);
    const newIdx = menus.findIndex((c) => c.id === overId);
    if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return;

    const next = [...menus];
    const [moved] = next.splice(oldIdx, 1);
    next.splice(newIdx, 0, moved);

    return onReorder(next);
  };

  return (
    <SortableGrid
      items={menus}
      onReorder={handleInternalReorder}
      renderItem={(menu: MenuRow) => (
        <MenuCard
          workspaceId={workspaceId}
          teamId={teamId}
          menu={menu}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )}
    />
  );
}