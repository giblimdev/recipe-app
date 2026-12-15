/*
path :           components/ingredient-category/IngredientCategoryList.tsx
tag :            ["ingredient-category", "list", "dnd", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue LISTE (lignes compactes) des catégories avec DnD.
                 Wrap SortableList (components/dnd/SortableList.tsx).
                 Chaque ligne : DragHandle + nom + description + badge
                 count ingrédients + actions (Modifier / Voir / Supprimer).

                 ⚠️ Interface SortableList supposée :
                   items: T[];
                   onReorder: (newOrder: T[]) => void | Promise<void>;
                   renderItem: (item: T) => ReactNode;
                   getItemId?: (item: T) => string;
                 Si l'interface réelle diffère, adapter 2 lignes (les props).

flow :           props categories → SortableList → renderItem → ligne.

ecosystem :      IngredientCategory = [...]
relatedFiles :   ["@/components/dnd/SortableList.tsx", "@/components/dnd/DragHandle.tsx"]
imports :        ["next/link", "lucide-react", "@/components/dnd/SortableList", "@/components/dnd/DragHandle", "@/components/ui/button", "@/lib/ingredient-category/types"]
exports :        ["IngredientCategoryList"]
useBy :          ["@/components/ingredient-category/IngredientCategoriesView.tsx"]

userStories :    ["*en tant que super admin je veux réordonner les catégories par drag&drop en vue liste",
                  "*en tant que super admin je veux éditer/supprimer une catégorie depuis la liste"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import Link from "next/link";
import { Pencil, Trash2, ExternalLink } from "lucide-react";
import { SortableList } from "@/components/dnd/SortableList";
import { DragHandle } from "@/components/dnd/DragHandle";
import { Button } from "@/components/ui/button";
import type { IngredientCategoryRow } from "@/lib/ingredient-category/types";

export type IngredientCategoryListProps = {
  categories: IngredientCategoryRow[];
  onReorder: (categories: IngredientCategoryRow[]) => void | Promise<void>;
  onEdit: (category: IngredientCategoryRow) => void;
  onDelete: (category: IngredientCategoryRow) => void;
};

export function IngredientCategoryList({
  categories,
  onReorder,
  onEdit,
  onDelete,
}: IngredientCategoryListProps) {
  return (
    <SortableList
      items={categories}
      getItemId={(c) => c.id}
      onReorder={onReorder}
      renderItem={(category) => (
        <div className="flex items-center gap-3 rounded-md border p-3">
          <DragHandle ariaLabel={`Réordonner ${category.name}`} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate font-medium">{category.name}</span>
              {category.ingredientCount > 0 && (
                <span
                  className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                  aria-label={`${category.ingredientCount} ingrédient(s) rattaché(s)`}
                >
                  {category.ingredientCount}
                </span>
              )}
            </div>
            {category.description && (
              <p className="truncate text-sm text-muted-foreground">
                {category.description}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1">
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