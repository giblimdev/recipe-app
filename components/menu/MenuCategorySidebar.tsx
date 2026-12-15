/*
path :           components/menu/MenuCategorySidebar.tsx
tag :            ["menu-category", "sidebar", "dnd", "client", "admin", "colorful"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Sidebar gauche colorée de la vue admin d'offre. Chaque
                 catégorie a sa couleur (getCategoryTone → CATEGORY_TONE_STYLES).
                 Layout par ligne :
                 - DragHandle hover-only à gauche (28×28 compact).
                 - Dot de couleur (indicateur visuel).
                 - Nom + count.
                 - Actions hover-only (edit/delete).
                 États :
                 - Selected : bg-{tone}-100 + text-{tone}-900 + font-semibold
                   + count badge blanc.
                 - Unselected hover : bg-{tone}-50 (subtle tint).
                 - Drag handle + actions : opacity 0 → 100 au hover.

flow :           categories → SortableList variant="bare" → renderItem
                 calcule tone via getCategoryTone(category.id).

ecosystem :      MenuCategory = [...]
relatedFiles :   ["@/components/dnd/SortableList.tsx", "@/components/dnd/DragHandle.tsx", "@/lib/menu/category-colors.ts", "@/lib/menu-category/types.ts"]
imports :        ["lucide-react", "@/components/dnd/SortableList", "@/components/dnd/DragHandle", "@/components/ui/button", "@/lib/menu/category-colors", "@/lib/menu-category/types"]
exports :        ["MenuCategorySidebar", "MenuCategorySidebarProps"]
useBy :          ["@/components/menu/MenuDetailView.tsx"]

userStories :    ["*en tant qu'admin je veux une sidebar colorée avec une couleur par catégorie",
                  "*en tant qu'admin je veux identifier au premier coup d'œil la catégorie sélectionnée"]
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
import {
  CATEGORY_TONE_STYLES,
  getCategoryTone,
} from "@/lib/menu/category-colors";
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
      className="gap-1"
      renderItem={(category: MenuCategoryRow, handleProps: SortableHandleProps) => {
        const isSelected = category.id === selectedId;
        const count = itemCounts[category.id] ?? 0;
        const tone = getCategoryTone(category.id);
        const styles = CATEGORY_TONE_STYLES[tone];

        return (
          <div
            className={`group/cat flex items-center gap-1.5 rounded-md border-l-4 px-2 py-2 transition-colors ${
              styles.borderLeft
            } ${
              isSelected
                ? `${styles.selectedBg} ${styles.selectedText} font-semibold`
                : `${styles.hoverBg}`
            }`}
          >
            <div className="opacity-0 transition-opacity group-hover/cat:opacity-100">
              <DragHandle
                {...handleProps.attributes}
                {...handleProps.listeners}
                disabled={handleProps.disabled}
                ariaLabel={`Réordonner ${category.name}`}
                className="!h-7 !w-7"
              />
            </div>

            <span
              className={`size-2 shrink-0 rounded-full ${styles.dot}`}
              aria-hidden="true"
            />

            <button
              type="button"
              onClick={() => onSelect(category.id)}
              className="min-w-0 flex-1 truncate text-left text-sm"
              aria-current={isSelected ? "true" : undefined}
            >
              {category.name}
            </button>

            <span
              className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] ${
                isSelected
                  ? `bg-white font-semibold shadow-sm ${styles.countSelectedText}`
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {count}
            </span>

            <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover/cat:opacity-100">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="!h-7 !w-7"
                onClick={() => onEdit(category)}
                aria-label={`Modifier ${category.name}`}
              >
                <Pencil className="h-3 w-3" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="!h-7 !w-7 text-destructive hover:text-destructive"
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