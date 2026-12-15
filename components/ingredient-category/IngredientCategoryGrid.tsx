/*
path :           components/ingredient-category/IngredientCategoryGrid.tsx
tag :            ["ingredient-category", "grid", "dnd", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue GRILLE (cartes) des catégories d'ingrédients avec DnD.
                 Wrap SortableGrid (components/dnd/SortableGrid.tsx).
                 Même logique que IngredientCategoryList : adapte la signature
                 (activeId, overId) de SortableGrid vers un tableau réordonné
                 passé au onReorder du parent.

                 Button n'a pas `asChild` → le lien "Voir" est un <Link> stylé
                 en ghost-icon.

flow :           props categories → SortableGrid → adapter onReorder →
                 parent (categories reorder → Server Action).

ecosystem :      IngredientCategory = [...]
relatedFiles :   ["@/components/dnd/SortableGrid.tsx", "@/components/dnd/DragHandle.tsx", "@/lib/ingredient-category/types.ts"]
imports :        [
                   "next/link",
                   "lucide-react",
                   "@/components/dnd/SortableGrid",
                   "@/components/dnd/DragHandle",
                   "@/components/ui/button",
                   "@/lib/ingredient-category/types",
                 ]
exports :        ["IngredientCategoryGrid", "IngredientCategoryGridProps"]
useBy :          ["@/components/ingredient-category/IngredientCategoriesView.tsx"]

userStories :    ["*en tant que super admin je veux réordonner les catégories par drag&drop en vue grille",
                  "*en tant que super admin je veux éditer/supprimer une catégorie depuis la grille",
                  "*en tant que super admin je veux cliquer sur une catégorie pour voir sa fiche"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import Link from "next/link";
import { Pencil, Trash2, ExternalLink } from "lucide-react";
import { SortableGrid } from "@/components/dnd/SortableGrid";
import { DragHandle } from "@/components/dnd/DragHandle";
import { Button } from "@/components/ui/button";
import type { IngredientCategoryRow } from "@/lib/ingredient-category/types";

export type IngredientCategoryGridProps = {
  categories: IngredientCategoryRow[];
  onReorder: (categories: IngredientCategoryRow[]) => void | Promise<void>;
  onEdit: (category: IngredientCategoryRow) => void;
  onDelete: (category: IngredientCategoryRow) => void;
};

export function IngredientCategoryGrid({
  categories,
  onReorder,
  onEdit,
  onDelete,
}: IngredientCategoryGridProps) {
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
    <SortableGrid
      items={categories}
      onReorder={handleInternalReorder}
      renderItem={(category: IngredientCategoryRow) => (
        <div className="flex h-full flex-col gap-3 rounded-lg border p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <DragHandle ariaLabel={`Réordonner ${category.name}`} />
              <span className="truncate font-medium">{category.name}</span>
            </div>
            {category.ingredientCount > 0 && (
              <span
                className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                aria-label={`${category.ingredientCount} ingrédient(s) rattaché(s)`}
              >
                {category.ingredientCount}
              </span>
            )}
          </div>

          {category.description ? (
            <p className="line-clamp-3 text-sm text-muted-foreground">
              {category.description}
            </p>
          ) : (
            <p className="text-sm italic text-muted-foreground">
              Aucune description.
            </p>
          )}

          <div className="mt-auto flex items-center justify-end gap-1">
            <Link
              href={`/superadmin/ingredient-categories/${category.id}`}
              aria-label={`Voir ${category.name}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <ExternalLink className="h-4 w-4" />
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-11 w-11"
              onClick={() => onEdit(category)}
              aria-label={`Modifier ${category.name}`}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-11 w-11 text-destructive"
              onClick={() => onDelete(category)}
              aria-label={`Supprimer ${category.name}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    />
  );
}