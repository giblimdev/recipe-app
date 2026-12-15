/*
path :           components/ingredient-category/IngredientCategoryList.tsx
tag :            ["ingredient-category", "list", "dnd", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue LISTE (lignes compactes) des catégories d'ingrédients
                 avec DnD. Wrap SortableList (components/dnd/SortableList.tsx).

                 Interface réelle de SortableList (déduite des erreurs TS) :
                   - items: T[]                            (générique)
                   - onReorder: (activeId: string, overId: string) => void | Promise<void>
                   - renderItem: (item: T) => ReactNode
                   (PAS de getItemId — le composant DnD lit item.id par convention)

                 Le composant calcule le NOUVEAU tableau à partir des 2 IDs
                 (activeId, overId) puis appelle le `onReorder` du PARENT
                 qui attend directement un tableau réordonné.

                 Button n'a pas `asChild` (pas de @radix-ui/react-slot dans
                 package.json) → le lien "Voir" est un <Link> stylé en
                 ghost-icon.

flow :           props categories → SortableList → adapter onReorder →
                 parent (categories reorder → Server Action).

ecosystem :      IngredientCategory = [
                   "@/actions/ingredient-category/actions.ts",
                   "@/app/superadmin/ingredient-categories/page.tsx",
                   "@/app/superadmin/ingredient-categories/[catIngId]/page.tsx",
                   "@/components/ingredient-category/IngredientCategoryList.tsx",
                   "@/components/ingredient-category/IngredientCategoryGrid.tsx",
                   "@/components/ingredient-category/FormIngredientCategory.tsx",
                   "@/components/ingredient-category/CategoryIngredientsList.tsx",
                   "@/components/ingredient-category/IngredientCategoriesView.tsx",
                   "@/components/ingredient-category/IngredientCategoryDetailView.tsx",
                   "@/lib/ingredient-category/types.ts",
                   "@/lib/ingredient-category/schemas.ts",
                   "@/lib/ingredient-category/queries.ts",
                   "@/lib/ingredient-category/service.ts",
                 ]
relatedFiles :   ["@/components/dnd/SortableList.tsx", "@/components/dnd/DragHandle.tsx", "@/lib/ingredient-category/types.ts"]
imports :        [
                   "next/link",
                   "lucide-react",
                   "@/components/dnd/SortableList",
                   "@/components/dnd/DragHandle",
                   "@/components/ui/button",
                   "@/lib/ingredient-category/types",
                 ]
exports :        ["IngredientCategoryList", "IngredientCategoryListProps"]
useBy :          ["@/components/ingredient-category/IngredientCategoriesView.tsx"]

userStories :    ["*en tant que super admin je veux réordonner les catégories par drag&drop en vue liste",
                  "*en tant que super admin je veux éditer/supprimer une catégorie depuis la liste",
                  "*en tant que super admin je veux cliquer sur une catégorie pour voir sa fiche"]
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
  // Adapte la signature (activeId, overId) de SortableList vers un tableau
  // réordonné passé au onReorder du parent (qui attend IngredientCategoryRow[]).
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
      renderItem={(category: IngredientCategoryRow) => (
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
            {/* Button n'a pas asChild → Link stylé en ghost-icon */}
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