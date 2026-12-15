/*
path :           components/menu/MenuDetailView.tsx
tag :            ["menu", "detail", "view", "client", "phase-9"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue client de la fiche menu. Utilise désormais les modules
                 Phase 9 : MenuCategoryList (catégories commerciales) +
                 MenuItemList (articles par catégorie) + MenuCategoryForm +
                 MenuItemForm.

                 ⚠️ Remplace le rendu Phase 8 (MenuCategories inline).
                 ⚠️ Les fichiers Phase 8 (MenuCategories.tsx, MenuItems.tsx)
                 peuvent être supprimés plus tard — pas obligatoire.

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
import { Plus, ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MenuActions } from "@/components/menu/MenuActions";
import { MenuDetails } from "@/components/menu/MenuDetails";
import { MenuCategoryList } from "@/components/menu-category/MenuCategoryList";
import { MenuCategoryForm } from "@/components/menu-category/MenuCategoryForm";
import { MenuItemList } from "@/components/menu-item/MenuItemList";
import { MenuItemForm } from "@/components/menu-item/MenuItemForm";
import {
  deleteMenuAction,
} from "@/actions/menu/actions";
import {
  deleteMenuCategoryAction,
  reorderMenuCategoriesAction,
} from "@/actions/menu-category/actions";
import {
  deleteMenuItemAction,
  reorderMenuItemsAction,
} from "@/actions/menu-item/actions";
import type {
  MenuItemRow,
  MenuRow,
  MenuSectionRow,
  RecipeRef,
} from "@/lib/menu/types";
import type { MenuCategoryRow } from "@/lib/menu-category/types";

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

  // Menu delete
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Category form
  const [catFormOpen, setCatFormOpen] = useState(false);
  const [catFormMode, setCatFormMode] = useState<"create" | "edit">("create");
  const [catEdit, setCatEdit] = useState<MenuCategoryRow | undefined>(undefined);

  // Category delete
  const [catDeleteOpen, setCatDeleteOpen] = useState(false);
  const [catDeleteTarget, setCatDeleteTarget] = useState<
    MenuCategoryRow | undefined
  >(undefined);
  const [catDeleting, setCatDeleting] = useState(false);

  // Item form
  const [itemFormOpen, setItemFormOpen] = useState(false);
  const [itemFormMode, setItemFormMode] = useState<"create" | "edit">("create");
  const [itemFormSection, setItemFormSection] = useState<string>("");
  const [itemEdit, setItemEdit] = useState<MenuItemRow | undefined>(undefined);

  // Item delete
  const [itemDeleteOpen, setItemDeleteOpen] = useState(false);
  const [itemDeleteTarget, setItemDeleteTarget] = useState<
    MenuItemRow | undefined
  >(undefined);
  const [itemDeleting, setItemDeleting] = useState(false);

  const deleteIsBlocked = menu.sectionCount > 0;

  const handleConfirmMenuDelete = async () => {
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

  const openCatCreate = () => {
    setCatFormMode("create");
    setCatEdit(undefined);
    setCatFormOpen(true);
  };
  const openCatEdit = (c: MenuCategoryRow) => {
    setCatFormMode("edit");
    setCatEdit(c);
    setCatFormOpen(true);
  };
  const openCatDelete = (c: MenuCategoryRow) => {
    setCatDeleteTarget(c);
    setCatDeleteOpen(true);
  };
  const confirmCatDelete = async () => {
    if (!catDeleteTarget) return;
    setCatDeleting(true);
    const result = await deleteMenuCategoryAction(
      catDeleteTarget.id,
      menu.id,
      workspaceId,
      teamId,
    );
    setCatDeleting(false);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }
    toast.success(`Catégorie « ${catDeleteTarget.name} » supprimée.`);
    setCatDeleteOpen(false);
    setCatDeleteTarget(undefined);
  };

  const handleCatReorder = async (next: MenuCategoryRow[]) => {
    const payload = next.map((s, index) => ({
      id: s.id,
      displayOrder: index,
    }));
    const result = await reorderMenuCategoriesAction(
      menu.id,
      workspaceId,
      teamId,
      payload,
    );
    if (!result.success) toast.error(result.error.message);
  };

  const openItemCreate = (sectionName: string) => {
    setItemFormMode("create");
    setItemFormSection(sectionName);
    setItemEdit(undefined);
    setItemFormOpen(true);
  };
  const openItemEdit = (item: MenuItemRow, sectionName: string) => {
    setItemFormMode("edit");
    setItemFormSection(sectionName);
    setItemEdit(item);
    setItemFormOpen(true);
  };
  const openItemDelete = (item: MenuItemRow) => {
    setItemDeleteTarget(item);
    setItemDeleteOpen(true);
  };
  const confirmItemDelete = async () => {
    if (!itemDeleteTarget) return;
    setItemDeleting(true);
    const result = await deleteMenuItemAction(
      itemDeleteTarget.id,
      menu.id,
      workspaceId,
      teamId,
    );
    setItemDeleting(false);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }
    toast.success(`Article « ${itemDeleteTarget.name} » supprimé.`);
    setItemDeleteOpen(false);
    setItemDeleteTarget(undefined);
  };

  const handleItemReorder = async (
    sectionName: string,
    next: MenuItemRow[],
  ) => {
    const payload = next.map((it, index) => ({
      id: it.id,
      displayOrder: index,
    }));
    const result = await reorderMenuItemsAction(
      workspaceId,
      teamId,
      menu.id,
      sectionName,
      payload,
    );
    if (!result.success) toast.error(result.error.message);
  };

  const itemCountsByCategory: Record<string, number> = {};
  for (const s of sections) {
    itemCountsByCategory[s.id] = items.filter((i) => i.Section === s.name).length;
  }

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

      <MenuDetails workspaceId={workspaceId} teamId={teamId} menu={menu} />

      {/* Section Catégories commerciales */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium uppercase text-muted-foreground">
          Catégories de menu ({sections.length})
        </h2>
        <Button onClick={openCatCreate} className="h-11">
          <Plus className="mr-2 h-4 w-4" />
          Ajouter une catégorie
        </Button>
      </div>

      {sections.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="mb-2 text-sm text-muted-foreground">
            Ajoutez une catégorie commerciale pour commencer.
          </p>
          <Button onClick={openCatCreate} className="h-11">
            <Plus className="mr-2 h-4 w-4" />
            Créer une catégorie
          </Button>
        </div>
      ) : (
        <MenuCategoryList
          categories={sections}
          itemCounts={itemCountsByCategory}
          onReorder={handleCatReorder}
          onEdit={openCatEdit}
          onDelete={openCatDelete}
          renderItemsForCategory={(category) => {
            const sectionItems = items.filter((i) => i.Section === category.name);
            return (
              <div className="flex flex-col gap-2">
                {sectionItems.length === 0 ? (
                  <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
                    Aucun article dans cette catégorie.
                  </p>
                ) : (
                  <MenuItemList
                    items={sectionItems}
                    onReorder={(next) =>
                      handleItemReorder(category.name, next)
                    }
                    onEdit={(item) => openItemEdit(item, category.name)}
                    onDelete={openItemDelete}
                  />
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-10 self-start"
                  onClick={() => openItemCreate(category.name)}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Ajouter un article
                </Button>
              </div>
            );
          }}
        />
      )}

      {/* Catégorie form */}
      <MenuCategoryForm
        open={catFormOpen}
        onOpenChange={setCatFormOpen}
        mode={catFormMode}
        workspaceId={workspaceId}
        teamId={teamId}
        menuId={menu.id}
        category={catEdit}
        onSuccess={() => setCatFormOpen(false)}
      />

      {/* Catégorie delete */}
      <Dialog open={catDeleteOpen} onOpenChange={setCatDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Supprimer « {catDeleteTarget?.name} » ?
            </DialogTitle>
            <DialogDescription>
              Cette action est irréversible. Si des articles existent dans
              cette catégorie, la suppression sera bloquée — supprimez-les
              d&apos;abord.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setCatDeleteOpen(false)}
              disabled={catDeleting}
              className="h-11"
            >
              Annuler
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={confirmCatDelete}
              disabled={catDeleting}
              aria-busy={catDeleting}
              className="h-11"
            >
              {catDeleting ? "Suppression…" : "Supprimer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Item form */}
      <MenuItemForm
        open={itemFormOpen}
        onOpenChange={setItemFormOpen}
        mode={itemFormMode}
        workspaceId={workspaceId}
        teamId={teamId}
        menuId={menu.id}
        sectionName={itemFormSection}
        item={itemEdit}
        recipes={recipes}
        onSuccess={() => setItemFormOpen(false)}
      />

      {/* Item delete */}
      <Dialog open={itemDeleteOpen} onOpenChange={setItemDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Supprimer « {itemDeleteTarget?.name} » ?
            </DialogTitle>
            <DialogDescription>Cette action est irréversible.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setItemDeleteOpen(false)}
              disabled={itemDeleting}
              className="h-11"
            >
              Annuler
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={confirmItemDelete}
              disabled={itemDeleting}
              aria-busy={itemDeleting}
              className="h-11"
            >
              {itemDeleting ? "Suppression…" : "Supprimer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Menu delete */}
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
              onClick={handleConfirmMenuDelete}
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