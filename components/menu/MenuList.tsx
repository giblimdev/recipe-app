/*
path :           components/menu/MenuList.tsx
tag :            ["menu", "list", "dnd", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue LISTE des menus avec DnD. Wrap SortableList.
                 MenuRow a déjà un champ `id`.

userStories :    ["*en tant qu'utilisateur je veux réordonner mes menus par drag&drop"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import Link from "next/link";
import { Pencil, Trash2, ExternalLink, ListTree } from "lucide-react";
import { SortableList } from "@/components/dnd/SortableList";
import { DragHandle } from "@/components/dnd/DragHandle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { MenuRow } from "@/lib/menu/types";

export type MenuListProps = {
  workspaceId: string;
  teamId: string;
  menus: MenuRow[];
  onReorder: (next: MenuRow[]) => void | Promise<void>;
  onEdit: (menu: MenuRow) => void;
  onDelete: (menu: MenuRow) => void;
};

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Publié",
  DRAFT: "Brouillon",
  ARCHIVED: "Archivé",
};

export function MenuList({
  workspaceId,
  teamId,
  menus,
  onReorder,
  onEdit,
  onDelete,
}: MenuListProps) {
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
    <SortableList
      items={menus}
      onReorder={handleInternalReorder}
      renderItem={(menu: MenuRow) => (
        <div className="flex items-center gap-3 rounded-md border p-3">
          <DragHandle ariaLabel={`Réordonner ${menu.name}`} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate font-medium">{menu.name}</span>
              <Badge
                variant={
                  menu.status === "ACTIVE"
                    ? "default"
                    : menu.status === "ARCHIVED"
                      ? "secondary"
                      : "outline"
                }
                className="shrink-0 text-xs"
              >
                {STATUS_LABEL[menu.status] ?? menu.status}
              </Badge>
            </div>
            {menu.description && (
              <p className="truncate text-xs text-muted-foreground">
                {menu.description}
              </p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
            <ListTree className="h-3 w-3" />
            <span>{menu.sectionCount}</span>
          </div>
          <div className="flex items-center gap-1">
            <Link
              href={`/business/workspaces/${workspaceId}/teams/${teamId}/menus/${menu.id}`}
              aria-label={`Voir ${menu.name}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <ExternalLink className="h-4 w-4" />
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-11 w-11"
              onClick={() => onEdit(menu)}
              aria-label={`Modifier ${menu.name}`}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-11 w-11 text-destructive"
              onClick={() => onDelete(menu)}
              aria-label={`Supprimer ${menu.name}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    />
  );
}