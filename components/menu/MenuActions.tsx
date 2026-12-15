/*
path :           components/menu/MenuActions.tsx
tag :            ["menu", "actions", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Groupe d'actions du menu (statut + delete).
                 Le change de statut appelle updateMenuAction.
                 Le delete ouvre le dialog du parent (via onDeleteClick).

userStories :    ["*en tant qu'utilisateur je veux publier/archiver/supprimer un menu"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { updateMenuAction } from "@/actions/menu/actions";
import type { MenuRow, MenuStatus } from "@/lib/menu/types";

export type MenuActionsProps = {
  workspaceId: string;
  teamId: string;
  menu: MenuRow;
  onDeleteClick: () => void;
};

export function MenuActions({
  workspaceId,
  teamId,
  menu,
  onDeleteClick,
}: MenuActionsProps) {
  const [changing, setChanging] = useState(false);

  const handleStatusChange = async (nextStatus: MenuStatus) => {
    if (nextStatus === menu.status) return;
    setChanging(true);
    const result = await updateMenuAction(menu.id, workspaceId, teamId, {
      name: menu.name,
      description: menu.description ?? undefined,
      status: nextStatus,
    });
    setChanging(false);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }
    toast.success(
      nextStatus === "ACTIVE"
        ? "Menu publié."
        : nextStatus === "ARCHIVED"
          ? "Menu archivé."
          : "Menu repassé en brouillon.",
    );
  };

  return (
    <div className="flex items-center gap-2">
      <select
        aria-label="Changer le statut"
        value={menu.status}
        onChange={(e) => handleStatusChange(e.target.value as MenuStatus)}
        disabled={changing}
        className="h-11 rounded-md border bg-background px-3 text-sm"
      >
        <option value="DRAFT">Brouillon</option>
        <option value="ACTIVE">Publié</option>
        <option value="ARCHIVED">Archivé</option>
      </select>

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