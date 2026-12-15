/*
path :           components/menu-item/MenuItemCard.tsx
tag :            ["menu-item", "card", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Carte d'un article (MenuCard-like). Affiche image (fallback
                 icône), nom, description, badges (isVegetarian/Vegan/Spicy/
                 GlutenFree), badge Disponible/Indisponible, count recette
                 liée (badge "Sans recette" si recipeId null), actions.

                 ⚠️ Pas de champ `price` dans le schéma → pas affiché.
                 ⚠️ Pas de `status` → mappé sur `isAvailable`.

userStories :    ["*en tant qu'utilisateur je veux voir une carte d'article"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import Image from "next/image";
import {
  Pencil,
  Trash2,
  Leaf,
  Flame,
  WheatOff,
  Ban,
  ImageIcon,
  BookOpen,
  ChefHat,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { MenuItemRow } from "@/lib/menu-item/types";

export type MenuItemCardProps = {
  item: MenuItemRow;
  onEdit: (item: MenuItemRow) => void;
  onDelete: (item: MenuItemRow) => void;
};

export function MenuItemCard({ item, onEdit, onDelete }: MenuItemCardProps) {
  return (
    <div className="flex h-full flex-col gap-3 rounded-lg border p-3">
      <div className="flex gap-3">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
          {item.imageUrl ? (
            <Image
              src={item.imageUrl}
              alt={item.name}
              width={64}
              height={64}
              className="h-full w-full object-cover"
              unoptimized
            />
          ) : (
            <ImageIcon className="h-5 w-5 text-muted-foreground" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <span className="truncate font-medium">{item.name}</span>
            <Badge
              variant={item.isAvailable ? "default" : "destructive"}
              className="shrink-0 text-xs"
            >
              {item.isAvailable ? "Disponible" : "Indisponible"}
            </Badge>
          </div>
          {item.description && (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
              {item.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-1">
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
            <ChefHat className="mr-1 h-3 w-3" /> Recette liée
          </Badge>
        )}
        {!item.isAvailable && (
          <Badge variant="destructive" className="text-xs">
            <Ban className="mr-1 h-3 w-3" /> Rupture
          </Badge>
        )}
      </div>

      <div className="mt-auto flex items-center justify-end gap-1">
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
  );
}