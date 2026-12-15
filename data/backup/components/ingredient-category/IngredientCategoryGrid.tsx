/*
path :           components/ingredient-category/IngredientCategoryGrid.tsx
tag :            ["ingredient-category", "grid", "dnd", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue GRILLE (cartes) des catégories avec DnD.
                 Wrap SortableGrid (components/dnd/SortableGrid.tsx).
                 Même logique que IngredientCategoryList mais en cards.

flow :           props categories → SortableGrid → renderItem → carte.

ecosystem :      IngredientCategory = [...]
relatedFiles :   ["@/components/dnd/SortableGrid.tsx", "@/components/dnd/DragHandle.tsx"]
imports :        ["next/link", "lucide-react", "@/components/dnd/SortableGrid", "@/components/dnd/DragHandle", "@/components/ui/button", "@/lib/ingredient-category/types"]
exports :        ["IngredientCategoryGrid"]
useBy :          ["@/components/ingredient-category/IngredientCategoriesView.tsx"]

userStories :    ["*en tant que super admin je veux réordonner les catégories par drag&drop en vue grille"]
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
  return (
    <SortableGrid
      items={categories}
      getItemId={(c) => c.id}
      onReorder={onReorder}
      renderItem={(category) => (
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
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="h-11 w-11"
              aria-label={`Voir ${category.name}`}
            >
              <Link href={`/superadmin/ingredient-categories/${category.id}`}>
                <ExternalLink className="h-4 w-4" />
              </Link>
            </Button>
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