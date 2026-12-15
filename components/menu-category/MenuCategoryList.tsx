/*
path :           components/menu-category/MenuCategoryList.tsx
tag :            ["menu-category", "list", "dnd", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Liste des catégories commerciales du menu avec DnD.
                 Wrap SortableList. Chaque catégorie est un accordéon qui
                 affiche les articles (via renderItem custom).

                 ⚠️ Les articles sont rendus par un composant enfant
                 (`renderItemsForCategory(category)`) injecté par le parent
                 (MenuDetailView) → permet à ce composant de rester
                 découplé de MenuItemList.

userStories :    ["*en tant qu'utilisateur je veux réordonner les catégories de mon menu"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { SortableList } from "@/components/dnd/SortableList";
import { DragHandle } from "@/components/dnd/DragHandle";
import { MenuCategoryCard } from "@/components/menu-category/MenuCategoryCard";
import type { MenuCategoryRow } from "@/lib/menu-category/types";

export type MenuCategoryListProps = {
  categories: MenuCategoryRow[];
  itemCounts: Record<string, number>;
  onReorder: (next: MenuCategoryRow[]) => void | Promise<void>;
  onEdit: (category: MenuCategoryRow) => void;
  onDelete: (category: MenuCategoryRow) => void;
  renderItemsForCategory: (category: MenuCategoryRow) => React.ReactNode;
};

export function MenuCategoryList({
  categories,
  itemCounts,
  onReorder,
  onEdit,
  onDelete,
  renderItemsForCategory,
}: MenuCategoryListProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const toggle = (id: string) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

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
      renderItem={(category: MenuCategoryRow) => {
        const isOpen = expanded[category.id] ?? true;
        return (
          <div className="rounded-lg border">
            <div className="flex items-start gap-2 p-3">
              <button
                type="button"
                onClick={() => toggle(category.id)}
                aria-label={isOpen ? "Replier" : "Déplier"}
                className="mt-1 inline-flex h-7 w-7 items-center justify-center rounded-md hover:bg-muted"
              >
                {isOpen ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>
              <DragHandle ariaLabel={`Réordonner ${category.name}`} />
              <div className="min-w-0 flex-1">
                <MenuCategoryCard
                  category={category}
                  itemCount={itemCounts[category.id] ?? 0}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              </div>
            </div>
            {isOpen && (
              <div className="border-t bg-muted/20 p-3">
                {renderItemsForCategory(category)}
              </div>
            )}
          </div>
        );
      }}
    />
  );
}