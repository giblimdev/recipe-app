/*
path :           components/menu/MenuCategorySidebar.tsx
tag :            ["menu-category", "sidebar", "dnd", "client", "admin"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Sidebar gauche de la vue admin d'offre. Liste verticale
                 des catégories commerciales avec :
                 - DragHandle (hover-only) pour réordonner.
                 - Nom + badge status (discret) + count articles.
                 - Sélection active (highlight primary/10).
                 - Actions hover (edit / delete).
                 - DnD vertical (SortableList variant="bare").

flow :           categories + selectedId + callbacks (onSelect, onReorder,
                 onEdit, onDelete) → SortableList bare → lignes cliquables.

ecosystem :      MenuCategory = [...]
relatedFiles :   ["@/components/dnd/SortableList.tsx", "@/components/dnd/DragHandle.tsx", "@/lib/menu-category/types.ts"]
imports :        ["lucide-react", "@/components/dnd/SortableList", "@/components/dnd/DragHandle", "@/components/ui/button", "@/lib/menu-category/types"]
exports :        ["MenuCategorySidebar", "MenuCategorySidebarProps"]
useBy :          ["@/components/menu/MenuDetailView.tsx"]

userStories :    ["*en tant qu'admin je veux sélectionner une catégorie dans une sidebar",
                  "*en tant qu'admin je veux réordonner mes catégories par DnD",
                  "*en tant qu'admin je veux voir le nombre d'articles par catégorie"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { Pencil, Trash2 } from "lucide-react";
import {
  SortableList,
  type SortableHandleProps,
} from "@/components/dnd/SortableList";
import { DragHandle } from "@/components/dnd/DragHandle";
import { Button } from "@/components/ui/button";
import type { MenuCategoryRow } from "@/lib/menu-category/types";

export type MenuCategorySidebarProps = {
  categories: MenuCategoryRow[];
  itemCounts: Record<string, number>;
  selectedId: string;
  onSelect: (id: string) => void;
  onReorder: (next: MenuCategoryRow[]) => void | Promise<void>;
  onEdit: (category: MenuCategoryRow) => void;
  onDelete: (category: MenuCategoryRow) => void;
};

export function MenuCategorySidebar({
  categories,
  itemCounts,
  selectedId,
  onSelect,
  onReorder,
  onEdit,
  onDelete,
}: MenuCategorySidebarProps) {
  const handleInternalReorder = (activeId: string, overId: string) => {
    const oldIdx = categories.findIndex((c) => c.id === activeId);
    const newIdx = categories.findIndex((c) => c.id === overId);
    if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return;
    const next = [...categories];
    const [moved] = next.splice(oldIdx, 1);
    next.splice(newIdx, 0, moved);
    return onReorder(next);
  };

  return (
    <SortableList
      items={categories}
      onReorder={handleInternalReorder}
      variant="bare"
      renderItem={(category: MenuCategoryRow, handleProps: SortableHandleProps) => {
        const isSelected = category.id === selectedId;
        const count = itemCounts[category.id] ?? 0;

        return (
          <div
            className={`group/cat flex items-center gap-1 rounded-md border px-2 py-2 transition-colors ${
              isSelected
                ? "border-primary/30 bg-primary/10"
                : "border-transparent hover:bg-muted"
            }`}
          >
            {/* DragHandle (hover-only) */}
            <div className="opacity-0 transition-opacity group-hover/cat:opacity-100">
              <DragHandle
                {...handleProps.attributes}
                {...handleProps.listeners}
                disabled={handleProps.disabled}
                ariaLabel={`Réordonner ${category.name}`}
                className="h-7 w-7"
              />
            </div>

            {/* Nom cliquable */}
            <button
              type="button"
              onClick={() => onSelect(category.id)}
              className={`min-w-0 flex-1 truncate text-left text-sm ${
                isSelected ? "font-medium" : ""
              }`}
              aria-current={isSelected ? "true" : undefined}
            >
              {category.name}
            </button>

            {/* Count */}
            <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
              {count}
            </span>

            {/* Actions (hover-only) */}
            <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover/cat:opacity-100">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => onEdit(category)}
                aria-label={`Modifier ${category.name}`}
              >
                <Pencil className="h-3 w-3" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-destructive hover:text-destructive"
                onClick={() => onDelete(category)}
                aria-label={`Supprimer ${category.name}`}
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
              </Button>
            </div>
          </div>
        );
      }}
    />
  );
}