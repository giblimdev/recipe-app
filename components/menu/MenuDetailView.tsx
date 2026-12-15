/*
path :           components/menu/MenuDetailView.tsx
tag :            ["menu", "detail", "view", "client", "admin", "sidebar", "colorful"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue admin de l'offre d'un menu. Layout sidebar + pane.
                 Couleurs par catégorie via getCategoryTone + CATEGORY_TONE_STYLES.
                 - BusinessPageHeader (icône Menu, tone violet).
                 - Sidebar gauche colorée (MenuCategorySidebar).
                 - Pane droite :
                   * Bannière colorée de la catégorie sélectionnée (bg-{tone}-50
                     + bordure gauche 4px + pastille icône + titre en {tone}-700)
                   * Grille de cards items (MenuItemGrid) qui héritent du ton.
                 Tous les states/handlers CRUD existants sont préservés.
                 La sélection de catégorie reste en state local.

flow :           props menu/sections/items → sidebar (MenuCategorySidebar)
                 + pane (bannière colorée + MenuItemGrid). Modales inchangées.

ecosystem :      Menu = [...]
relatedFiles :   ["@/components/menu/MenuActions.tsx", "@/components/menu/MenuDetails.tsx", "@/components/menu/MenuCategorySidebar.tsx", "@/components/menu-category/MenuCategoryForm.tsx", "@/components/menu-item/MenuItemGrid.tsx", "@/components/menu-item/MenuItemForm.tsx", "@/components/shared/BusinessPageHeader.tsx", "@/lib/menu/category-colors.ts", "@/actions/menu/actions.ts", "@/actions/menu-category/actions.ts", "@/actions/menu-item/actions.ts"]
imports :        ["react", "next/navigation", "sonner", "lucide-react", "@/components/ui/button", "@/components/ui/dialog", "@/components/shared/BusinessPageHeader", "@/components/menu/MenuActions", "@/components/menu/MenuDetails", "@/components/menu/MenuCategorySidebar", "@/components/menu-category/MenuCategoryForm", "@/components/menu-item/MenuItemGrid", "@/components/menu-item/MenuItemForm", "@/actions/menu/actions", "@/actions/menu-category/actions", "@/actions/menu-item/actions", "@/lib/menu/types", "@/lib/menu-category/types", "@/lib/menu/category-colors"]
exports :        ["MenuDetailView"]
useBy :          ["@/app/business/workspaces/[workspaceId]/teams/[teamId]/menus/[menuId]/page.tsx"]

userStories :    ["*en tant qu'admin je veux une vue colorée : chaque catégorie a sa couleur, les cards items héritent",
                  "*en tant qu'admin je veux identifier immédiatement la catégorie active et ses articles"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Menu as MenuIcon, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BusinessPageHeader } from "@/components/shared/BusinessPageHeader";
import { MenuActions } from "@/components/menu/MenuActions";
import { MenuDetails } from "@/components/menu/MenuDetails";
import { MenuCategorySidebar } from "@/components/menu/MenuCategorySidebar";
import { MenuCategoryForm } from "@/components/menu-category/MenuCategoryForm";
import { MenuItemGrid } from "@/components/menu-item/MenuItemGrid";
import { MenuItemForm } from "@/components/menu-item/MenuItemForm";
import { deleteMenuAction } from "@/actions/menu/actions";
import {
  deleteMenuCategoryAction,
  reorderMenuCategoriesAction,
} from "@/actions/menu-category/actions";
import {
  deleteMenuItemAction,
  reorderMenuItemsAction,
} from "@/actions/menu-item/actions";
import {
  CATEGORY_TONE_STYLES,
  getCategoryTone,
} from "@/lib/menu/category-colors";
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

  const [selectedCatId, setSelectedCatId] = useState<string>(
    sections[0]?.id ?? "",
  );

  const selectedCategory = useMemo(
    () => sections.find((s) => s.id === selectedCatId),
    [sections, selectedCatId],
  );
  const selectedItems = useMemo(
    () =>
      selectedCategory
        ? items.filter((i) => i.Section === selectedCategory.name)
        : [],
    [items, selectedCategory],
  );
  const selectedTone = selectedCategory
    ? getCategoryTone(selectedCategory.id)
    : "violet";
  const selectedStyles = CATEGORY_TONE_STYLES[selectedTone];

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [catFormOpen, setCatFormOpen] = useState(false);
  const [catFormMode, setCatFormMode] = useState<"create" | "edit">("create");
  const [catEdit, setCatEdit] = useState<MenuCategoryRow | undefined>(undefined);

  const [catDeleteOpen, setCatDeleteOpen] = useState(false);
  const [catDeleteTarget, setCatDeleteTarget] = useState<
    MenuCategoryRow | undefined
  >(undefined);
  const [catDeleting, setCatDeleting] = useState(false);

  const [itemFormOpen, setItemFormOpen] = useState(false);
  const [itemFormMode, setItemFormMode] = useState<"create" | "edit">("create");
  const [itemFormSection, setItemFormSection] = useState<string>("");
  const [itemEdit, setItemEdit] = useState<MenuItemRow | undefined>(undefined);

  const [itemDeleteOpen, setItemDeleteOpen] = useState(false);
  const [itemDeleteTarget, setItemDeleteTarget] = useState<
    MenuItemRow | undefined
  >(undefined);
  const [itemDeleting, setItemDeleting] = useState(false);

  const deleteIsBlocked = menu.sectionCount > 0;

  // Handlers inchangés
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
    if (catDeleteTarget.id === selectedCatId) {
      setSelectedCatId("");
    }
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

  const itemCountsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of sections) {
      counts[s.id] = items.filter((i) => i.Section === s.name).length;
    }
    return counts;
  }, [sections, items]);

  return (
    <div className="flex flex-col">
      <BusinessPageHeader
        title={menu.name}
        description={teamName}
        breadcrumb={[
          { label: "Workspaces", href: "/business/workspaces" },
          {
            label: teamName,
            href: `/business/workspaces/${workspaceId}/teams/${teamId}`,
          },
          {
            label: "Menus",
            href: `/business/workspaces/${workspaceId}/teams/${teamId}/menus`,
          },
          { label: menu.name },
        ]}
        icon={<MenuIcon className="size-5" />}
        tone="violet"
        actions={
          <MenuActions
            workspaceId={workspaceId}
            teamId={teamId}
            menu={menu}
            onDeleteClick={() => setDeleteOpen(true)}
          />
        }
      />

      <div className="flex flex-col gap-4 p-4 sm:p-6 lg:flex-row lg:gap-6">
        {/* ─── Sidebar catégories ────────────────────────────────────── */}
        <aside className="flex flex-col gap-3 lg:w-64 lg:shrink-0">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Catégories ({sections.length})
            </h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={openCatCreate}
              className="h-8"
            >
              <Plus className="mr-1 h-3 w-3" />
              Nouvelle
            </Button>
          </div>

          {sections.length === 0 ? (
            <div className="rounded-lg border border-dashed p-4 text-center">
              <p className="mb-2 text-xs text-muted-foreground">
                Aucune catégorie.
              </p>
              <Button onClick={openCatCreate} size="sm" className="h-8">
                <Plus className="mr-1 h-3 w-3" />
                Créer une catégorie
              </Button>
            </div>
          ) : (
            <MenuCategorySidebar
              categories={sections}
              itemCounts={itemCountsByCategory}
              selectedId={selectedCatId}
              onSelect={setSelectedCatId}
              onReorder={handleCatReorder}
              onEdit={openCatEdit}
              onDelete={openCatDelete}
            />
          )}

          <details className="rounded-md border bg-muted/30 p-3">
            <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Infos du menu
            </summary>
            <div className="mt-3">
              <MenuDetails
                workspaceId={workspaceId}
                teamId={teamId}
                menu={menu}
              />
            </div>
          </details>
        </aside>

        {/* ─── Pane droite ──────────────────────────────────────────── */}
        <main className="flex flex-1 flex-col gap-4">
          {!selectedCategory ? (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <p className="mb-2 text-sm text-muted-foreground">
                {sections.length === 0
                  ? "Créez une première catégorie pour commencer."
                  : "Sélectionnez une catégorie dans la sidebar."}
              </p>
              {sections.length === 0 && (
                <Button onClick={openCatCreate} className="h-11">
                  <Plus className="mr-2 h-4 w-4" />
                  Créer une catégorie
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* Bannière colorée de la catégorie sélectionnée */}
              <div
                className={`flex items-center justify-between gap-3 rounded-lg border-l-4 p-4 ${selectedStyles.borderLeft} ${selectedStyles.paneBg}`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex size-11 shrink-0 items-center justify-center rounded-md ${selectedStyles.iconBg}`}
                    aria-hidden="true"
                  >
                    <UtensilsCrossed className="size-5" />
                  </div>
                  <div className="min-w-0">
                    <h2
                      className={`truncate text-lg font-semibold ${selectedStyles.paneText}`}
                    >
                      {selectedCategory.name}
                    </h2>
                    <p className="truncate text-xs text-muted-foreground">
                      {selectedItems.length} article
                      {selectedItems.length > 1 ? "s" : ""}
                      {selectedCategory.description && (
                        <> · {selectedCategory.description}</>
                      )}
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => openItemCreate(selectedCategory.name)}
                  className="h-11 shrink-0"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Nouvel article
                </Button>
              </div>

              {/* Grille des items */}
              {selectedItems.length === 0 ? (
                <div className="rounded-lg border border-dashed p-8 text-center">
                  <p className="mb-2 text-sm text-muted-foreground">
                    Aucun article dans cette catégorie.
                  </p>
                  <Button
                    onClick={() => openItemCreate(selectedCategory.name)}
                    className="h-11"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Créer un article
                  </Button>
                </div>
              ) : (
                <MenuItemGrid
                  items={selectedItems}
                  categoryTone={selectedTone}
                  onReorder={(next) =>
                    handleItemReorder(selectedCategory.name, next)
                  }
                  onEdit={(item) =>
                    openItemEdit(item, selectedCategory.name)
                  }
                  onDelete={openItemDelete}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* ─── Modales (inchangées) ─────────────────────────────────────── */}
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

      <Dialog open={itemDeleteOpen} onOpenChange={setItemDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Supprimer « {itemDeleteTarget?.name} » ?
            </DialogTitle>
            <DialogDescription>
              Cette action est irréversible.
            </DialogDescription>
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