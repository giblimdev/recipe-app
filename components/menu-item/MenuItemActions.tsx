/*
path :           components/menu-item/MenuItemActions.tsx
tag :            ["menu-item", "actions", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Groupe d'actions pour un article (Modifier / Supprimer /
                 "Composer" — toggle isAvailable).
                 "Composer" = toggle Disponible/Rupture via updateMenuItemAction.
                 Ce composant est utilisé dans MenuItemDetails (page détail
                 optionnelle) ou peut être intégré dans une fiche.

userStories :    ["*en tant qu'utilisateur je veux modifier/supprimer/composer un article"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Trash2, Ban, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { updateMenuItemAction } from "@/actions/menu-item/actions";
import type { MenuItemRow } from "@/lib/menu-item/types";

export type MenuItemActionsProps = {
  workspaceId: string;
  teamId: string;
  menuId: string;
  item: MenuItemRow;
  onEditClick: () => void;
  onDeleteClick: () => void;
};

export function MenuItemActions({
  workspaceId,
  teamId,
  menuId,
  item,
  onEditClick,
  onDeleteClick,
}: MenuItemActionsProps) {
  const [toggling, setToggling] = useState(false);

  const toggleAvailable = async () => {
    setToggling(true);
    const result = await updateMenuItemAction(
      item.id,
      menuId,
      workspaceId,
      teamId,
      {
        name: item.name,
        description: item.description ?? undefined,
        imageUrl: item.imageUrl ?? undefined,
        recipeId: item.recipeId,
        isVegetarian: item.isVegetarian,
        isVegan: item.isVegan,
        isSpicy: item.isSpicy,
        isGlutenFree: item.isGlutenFree,
        isAvailable: !item.isAvailable,
      },
    );
    setToggling(false);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }
    toast.success(
      !item.isAvailable
        ? `Article « ${item.name} » remis en disponibilité.`
        : `Article « ${item.name} » passé en rupture.`,
    );
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        variant="outline"
        onClick={onEditClick}
        className="h-11"
      >
        <Pencil className="mr-2 h-4 w-4" />
        Modifier
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={toggleAvailable}
        disabled={toggling}
        aria-busy={toggling}
        className="h-11"
      >
        {item.isAvailable ? (
          <>
            <Ban className="mr-2 h-4 w-4" />
            Passer en rupture
          </>
        ) : (
          <>
            <CheckCircle2 className="mr-2 h-4 w-4" />
            Rendre disponible
          </>
        )}
      </Button>
      <Button
        type="button"
        variant="destructive"
        onClick={onDeleteClick}
        className="h-11"
      >
        <Trash2 className="mr-2 h-4 w-4" />
        Supprimer
      </Button>
    </div>
  );
}