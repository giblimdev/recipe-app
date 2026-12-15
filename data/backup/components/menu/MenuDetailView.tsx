/*
path :           components/menu/MenuDetailView.tsx
tag :            ["menu", "detail", "view", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue client de la fiche détaillée. Sections :
                 - Header : back, titre, badge statut
                 - MenuActions (status change + delete)
                 - MenuDetails (inline edit nom/description)
                 - MenuCategories (sections + items avec DnD)

userStories :    ["*en tant qu'utilisateur je veux gérer un menu complet"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MenuActions } from "@/components/menu/MenuActions";
import { MenuDetails } from "@/components/menu/MenuDetails";
import { MenuCategories } from "@/components/menu/MenuCategories";
import { deleteMenuAction } from "@/actions/menu/actions";
import type {
  MenuItemRow,
  MenuRow,
  MenuSectionRow,
  RecipeRef,
} from "@/lib/menu/types";

export type MenuDetailViewProps = {
  workspaceId: string;
  teamId: string;
  teamName: string;
  menu: MenuRow;
  sections: MenuSectionRow[];
  items: MenuItemRow[];
  recipes: RecipeRef[];
};

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Publié",
  DRAFT: "Brouillon",
  ARCHIVED: "Archivé",
};

export function MenuDetailView({
  workspaceId,
  teamId,
  teamName,
  menu,
  sections,
  items,
  recipes,
}: MenuDetailViewProps) {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const deleteIsBlocked = menu.sectionCount > 0;

  const handleConfirmDelete = async () => {
    setDeleting(true);
    const result = await deleteMenuAction(menu.id, workspaceId, teamId);
    setDeleting(false);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }
    toast.success(`Menu « ${menu.name} » supprimé.`);
    router.push(`/business/workspaces/${workspaceId}/teams/${teamId}/menus`);
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <Link
            href={`/business/workspaces/${workspaceId}/teams/${teamId}/menus`}
            aria-label="Retour à la liste"
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold sm:text-2xl">
                {menu.name}
              </h1>
              <Badge
                variant={
                  menu.status === "ACTIVE"
                    ? "default"
                    : menu.status === "ARCHIVED"
                      ? "secondary"
                      : "outline"
                }
              >
                {STATUS_LABEL[menu.status] ?? menu.status}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{teamName}</p>
          </div>
        </div>

        <MenuActions
          workspaceId={workspaceId}
          teamId={teamId}
          menu={menu}
          onDeleteClick={() => setDeleteOpen(true)}
        />
      </div>

      <MenuDetails
        workspaceId={workspaceId}
        teamId={teamId}
        menu={menu}
      />

      <MenuCategories
        workspaceId={workspaceId}
        teamId={teamId}
        menuId={menu.id}
        sections={sections}
        items={items}
        recipes={recipes}
      />

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer « {menu.name} » ?</DialogTitle>
            <DialogDescription>
              {deleteIsBlocked
                ? `Ce menu contient ${menu.sectionCount} catégorie(s). Supprimez-les avant de supprimer le menu.`
                : "Cette action est irréversible."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              disabled={deleting}
              className="h-11"
            >
              Annuler
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleting || deleteIsBlocked}
              aria-busy={deleting}
              className="h-11"
            >
              {deleting ? "Suppression…" : "Supprimer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}