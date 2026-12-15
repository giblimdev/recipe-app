/*
path :           components/menu-item/MenuItemCard.tsx
tag :            ["menu-item", "card", "client", "admin", "colorful"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Card admin COLORÉE d'un article. Hérite du ton de sa
                 catégorie (prop `tone`) → toute la card est teintée :
                 - Bordure gauche 4px + bordure 1px (toutes) en {tone}-200
                 - Fond bg-{tone}-50 (light) / bg-{tone}-950/40 (dark)
                 - Pastille icône en haut à gauche (bg-{tone}-100 + icône
                   colorée) → repère visuel de domaine
                 - Badges sémantiques REMPLIS (pas outline) : Végé=emerald,
                   Vegan=green, Épicé=red, Sans gluten=amber, Recette=violet,
                   Rupture=red
                 - Actions hover-only (opacity 0 → 100 au hover de la card)
                 - Hover card : shadow-md subtle

                 ⚠️ Utilise un <div> natif (pas CardSurface) car le wrapper
                 SortableGrid bare n'ajoute pas de bordure → on contrôle
                 tout (évite le double border).

flow :           item + tone (CategoryTone) → classes CATEGORY_TONE_STYLES
                 → rendu coloré.

ecosystem :      MenuItem = [...]
relatedFiles :   ["@/lib/menu/category-colors.ts", "@/lib/menu-item/types.ts"]
imports :        ["lucide-react", "@/components/ui/button", "@/lib/menu/category-colors", "@/lib/menu-item/types"]
exports :        ["MenuItemCard", "MenuItemCardProps"]
useBy :          ["@/components/menu-item/MenuItemGrid.tsx"]

userStories :    ["*en tant qu'admin je veux une card COLORÉE qui hérite du ton de sa catégorie",
                  "*en tant qu'admin je veux voir les caractéristiques (Végé, Épicé, SG…) avec des badges colorés"]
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
  ChefHat,
  UtensilsCrossed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CATEGORY_TONE_STYLES,
  type CategoryTone,
} from "@/lib/menu/category-colors";
import type { MenuItemRow } from "@/lib/menu-item/types";

export type MenuItemCardProps = {
  tone: CategoryTone;
  item: MenuItemRow;
  onEdit: (item: MenuItemRow) => void;
  onDelete: (item: MenuItemRow) => void;
};

/* Badges sémantiques — remplis (pas outline) pour la couleur */
const BADGE_BASE =
  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium";

const SEMANTIC_BADGES = {
  vegetarian:
    "border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200",
  vegan:
    "border-green-300 bg-green-100 text-green-800 dark:border-green-800 dark:bg-green-950/60 dark:text-green-200",
  spicy:
    "border-red-300 bg-red-100 text-red-800 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200",
  glutenFree:
    "border-amber-300 bg-amber-100 text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
  recipe:
    "border-violet-300 bg-violet-100 text-violet-800 dark:border-violet-800 dark:bg-violet-950/60 dark:text-violet-200",
  rupture:
    "border-red-400 bg-red-100 text-red-900 dark:border-red-900 dark:bg-red-950/70 dark:text-red-100",
};

export function MenuItemCard({
  tone,
  item,
  onEdit,
  onDelete,
}: MenuItemCardProps) {
  const styles = CATEGORY_TONE_STYLES[tone];

  return (
    <div
      className={`group/item flex h-full flex-col gap-3 rounded-lg border border-l-4 p-4 pt-14 transition-shadow hover:shadow-md ${styles.cardBorder} ${styles.borderLeft} ${styles.cardTint}`}
    >
      {/* Header : pastille icône colorée + nom + rupture */}
      <div className="flex items-start gap-3">
        <div
          className={`flex size-9 shrink-0 items-center justify-center rounded-md ${styles.iconBg}`}
          aria-hidden="true"
        >
          {item.recipeId ? (
            <ChefHat className="size-4" />
          ) : (
            <UtensilsCrossed className="size-4" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold leading-tight">
            {item.name}
          </h3>
          {!item.isAvailable && (
            <span className={`mt-1 ${BADGE_BASE} ${SEMANTIC_BADGES.rupture}`}>
              <Ban className="size-2.5" aria-hidden="true" />
              Rupture
            </span>
          )}
        </div>
      </div>

      {/* Description */}
      {item.description && (
        <p className="line-clamp-2 text-xs text-muted-foreground">
          {item.description}
        </p>
      )}

      {/* Badges caractéristiques (remplis, colorés) */}
      {(item.isVegetarian ||
        item.isVegan ||
        item.isSpicy ||
        item.isGlutenFree ||
        item.recipeId) && (
        <div className="flex flex-wrap gap-1">
          {item.isVegetarian && (
            <span className={`${BADGE_BASE} ${SEMANTIC_BADGES.vegetarian}`}>
              <Leaf className="size-2.5" aria-hidden="true" />
              Végé
            </span>
          )}
          {item.isVegan && (
            <span className={`${BADGE_BASE} ${SEMANTIC_BADGES.vegan}`}>
              Vegan
            </span>
          )}
          {item.isSpicy && (
            <span className={`${BADGE_BASE} ${SEMANTIC_BADGES.spicy}`}>
              <Flame className="size-2.5" aria-hidden="true" />
              Épicé
            </span>
          )}
          {item.isGlutenFree && (
            <span className={`${BADGE_BASE} ${SEMANTIC_BADGES.glutenFree}`}>
              <WheatOff className="size-2.5" aria-hidden="true" />
              Sans gluten
            </span>
          )}
          {item.recipeId && (
            <span className={`${BADGE_BASE} ${SEMANTIC_BADGES.recipe}`}>
              <ChefHat className="size-2.5" aria-hidden="true" />
              Recette
            </span>
          )}
        </div>
      )}

      {/* Actions hover-only */}
      <div className="mt-auto flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover/item:opacity-100">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-9"
          onClick={() => onEdit(item)}
          aria-label={`Modifier ${item.name}`}
        >
          <Pencil className="size-3.5" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-9 text-destructive hover:text-destructive"
          onClick={() => onDelete(item)}
          aria-label={`Supprimer ${item.name}`}
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}