/*
path :           components/menu-item/MenuItemList.tsx
tag :            ["menu-item", "list", "dnd", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Liste des articles d'UNE catégorie avec DnD intra-catégorie.
                 Wrap SortableList. Chaque ligne : DragHandle, nom, badges,
                 badges caractéristiques, actions.

userStories :    ["*en tant qu'utilisateur je veux réordonner les articles d'une catégorie"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import {
  Pencil,
  Trash2,
  Leaf,
  Flame,
  WheatOff,
  Ban,
  BookOpen,
  ChefHat,
} from "lucide-react";
import { SortableList } from "@/components/dnd/SortableList";
import { DragHandle } from "@/components/dnd/DragHandle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { MenuItemRow } from "@/lib/menu-item/types";

export type MenuItemListProps = {
  items: MenuItemRow[];
  onReorder: (next: MenuItemRow[]) => void | Promise<void>;
  onEdit: (item: MenuItemRow) => void;
  onDelete: (item: MenuItemRow) => void;
};

export function MenuItemList({
  items,
  onReorder,
  onEdit,
  onDelete,
}: MenuItemListProps) {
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
    <SortableList
      items={items}
      onReorder={handleInternalReorder}
      renderItem={(item: MenuItemRow) => (
        <div className="flex items-center gap-3 rounded-md border p-2">
          <DragHandle ariaLabel={`Réordonner ${item.name}`} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1">
              <span className="truncate text-sm font-medium">{item.name}</span>
              {item.isVegetarian && (
                <Badge variant="outline" className="text-xs">
                  <Leaf className="mr-1 h-3 w-3" /> Végé
                </Badge>
              )}
              {item.isVegan && (
                <Badge variant="outline" className="text-xs">
                  Vegan
                </Badge>
              )}
              {item.isSpicy && (
                <Badge variant="outline" className="text-xs">
                  <Flame className="mr-1 h-3 w-3" /> Épicé
                </Badge>
              )}
              {item.isGlutenFree && (
                <Badge variant="outline" className="text-xs">
                  <WheatOff className="mr-1 h-3 w-3" /> Sans gluten
                </Badge>
              )}
              {!item.recipeId && (
                <Badge variant="secondary" className="text-xs">
                  <BookOpen className="mr-1 h-3 w-3" /> Sans recette
                </Badge>
              )}
              {item.recipeId && (
                <Badge variant="secondary" className="text-xs">
                  <ChefHat className="mr-1 h-3 w-3" /> Recette
                </Badge>
              )}
              {!item.isAvailable && (
                <Badge variant="destructive" className="text-xs">
                  <Ban className="mr-1 h-3 w-3" /> Rupture
                </Badge>
              )}
            </div>
            {item.description && (
              <p className="truncate text-xs text-muted-foreground">
                {item.description}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-11 w-11"
              onClick={() => onEdit(item)}
              aria-label={`Modifier ${item.name}`}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-11 w-11 text-destructive"
              onClick={() => onDelete(item)}
              aria-label={`Supprimer ${item.name}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    />
  );
}