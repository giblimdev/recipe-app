/*
path :           components/menu-category/MenuCategoryCard.tsx
tag :            ["menu-category", "card", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Carte d'une catégorie commerciale (utilisée en vue grille
                 ou dans MenuCategoryList). Affiche nom, description, badge
                 statut, count articles, actions.

                 ⚠️ Libellé UI : "Catégorie de menu" pour ne pas confondre
                 avec "Catégorie d'ingrédient" (Phase 4).

userStories :    ["*en tant qu'utilisateur je veux voir une carte de catégorie de menu"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { Pencil, Trash2, ListTree } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { MenuCategoryRow } from "@/lib/menu-category/types";

export type MenuCategoryCardProps = {
  category: MenuCategoryRow;
  itemCount: number;
  onEdit: (category: MenuCategoryRow) => void;
  onDelete: (category: MenuCategoryRow) => void;
};

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Actif",
  DRAFT: "Brouillon",
  ARCHIVED: "Archivé",
};

export function MenuCategoryCard({
  category,
  itemCount,
  onEdit,
  onDelete,
}: MenuCategoryCardProps) {
  return (
    <div className="flex h-full flex-col gap-2 rounded-lg border p-3">
      <div className="flex items-start justify-between gap-2">
        <span className="truncate font-medium">{category.name}</span>
        <Badge
          variant={category.status === "ACTIVE" ? "default" : "secondary"}
          className="shrink-0 text-xs"
        >
          {STATUS_LABEL[category.status] ?? category.status}
        </Badge>
      </div>
      {category.description && (
        <p className="line-clamp-2 text-xs text-muted-foreground">
          {category.description}
        </p>
      )}
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <ListTree className="h-3 w-3" />
        <span>
          {itemCount} article{itemCount > 1 ? "s" : ""}
        </span>
      </div>
      <div className="mt-auto flex items-center justify-end gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          onClick={() => onEdit(category)}
          aria-label={`Modifier ${category.name}`}
        >
          <Pencil className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-9 w-9 text-destructive"
          onClick={() => onDelete(category)}
          aria-label={`Supprimer ${category.name}`}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}