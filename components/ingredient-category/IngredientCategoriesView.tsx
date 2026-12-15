/*
path :           components/ingredient-category/IngredientCategoriesView.tsx
tag :            ["ingredient-category", "view", "wrapper", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Wrapper client de la page liste. Gère :
                 - toggle liste/grille (state local, persistable plus tard) ;
                 - modale FormIngredientCategory (create/edit) ;
                 - dialog de confirmation de suppression (bloquant si
                   ingredientCount > 0) ;
                 - handler onReorder → reorderIngredientCategoriesAction.
                 État vide : message + CTA "Créer une catégorie".

flow :           props categories → viewMode → List|Grid → callbacks
                 openCreate/openEdit/openDelete → modales.

ecosystem :      IngredientCategory = [...]
relatedFiles :   ["@/components/ingredient-category/IngredientCategoryList.tsx", "@/components/ingredient-category/IngredientCategoryGrid.tsx", "@/components/ingredient-category/FormIngredientCategory.tsx", "@/actions/ingredient-category/actions.ts"]
imports :        ["react", "sonner", "lucide-react", "@/components/ui/button", "@/components/ui/dialog", "@/components/ingredient-category/IngredientCategoryList", "@/components/ingredient-category/IngredientCategoryGrid", "@/components/ingredient-category/FormIngredientCategory", "@/actions/ingredient-category/actions", "@/lib/ingredient-category/types"]
exports :        ["IngredientCategoriesView"]
useBy :          ["@/app/superadmin/ingredient-categories/page.tsx"]

userStories :    ["*en tant que super admin je veux basculer entre liste et grille",
                  "*en tant que super admin je veux créer/éditer/supprimer/réordonner des catégories"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { IngredientCategoryList } from "@/components/ingredient-category/IngredientCategoryList";
import { IngredientCategoryGrid } from "@/components/ingredient-category/IngredientCategoryGrid";
import { FormIngredientCategory } from "@/components/ingredient-category/FormIngredientCategory";
import {
  deleteIngredientCategoryAction,
  reorderIngredientCategoriesAction,
} from "@/actions/ingredient-category/actions";
import type { IngredientCategoryRow } from "@/lib/ingredient-category/types";

export type IngredientCategoriesViewProps = {
  categories: IngredientCategoryRow[];
};

type ViewMode = "list" | "grid";

export function IngredientCategoriesView({
  categories,
}: IngredientCategoriesViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("list");

  // Modale de création/édition
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [formCategory, setFormCategory] = useState<
    IngredientCategoryRow | undefined
  >(undefined);

  // Dialog de suppression
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteCategory, setDeleteCategory] =
    useState<IngredientCategoryRow | undefined>(undefined);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setFormMode("create");
    setFormCategory(undefined);
    setFormOpen(true);
  };

  const openEdit = (category: IngredientCategoryRow) => {
    setFormMode("edit");
    setFormCategory(category);
    setFormOpen(true);
  };

  const openDelete = (category: IngredientCategoryRow) => {
    setDeleteCategory(category);
    setDeleteOpen(true);
  };

  const handleReorder = async (next: IngredientCategoryRow[]) => {
    // Le composant DnD gère déjà son propre état optimiste — on persiste
    // simplement le nouvel ordre.
    const payload = next.map((c, index) => ({
      id: c.id,
      displayOrder: index,
    }));

    const result = await reorderIngredientCategoriesAction(payload);
    if (!result.success) {
      toast.error(result.error.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteCategory) return;

    setDeleting(true);
    const result = await deleteIngredientCategoryAction(deleteCategory.id);
    setDeleting(false);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    toast.success(`Catégorie « ${deleteCategory.name} » supprimée.`);
    setDeleteOpen(false);
    setDeleteCategory(undefined);
  };

  const deleteIsBlocked =
    (deleteCategory?.ingredientCount ?? 0) > 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold sm:text-2xl">
            Catégories d&apos;ingrédients
          </h1>
          <p className="text-sm text-muted-foreground">
            Organisez vos ingrédients par catégorie.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Mode d'affichage"
            className="inline-flex overflow-hidden rounded-md border"
          >
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list"}
              className={`h-11 px-4 text-sm ${
                viewMode === "list"
                  ? "bg-primary text-primary-foreground"
                  : "bg-background"
              }`}
            >
              Liste
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-pressed={viewMode === "grid"}
              className={`h-11 px-4 text-sm ${
                viewMode === "grid"
                  ? "bg-primary text-primary-foreground"
                  : "bg-background"
              }`}
            >
              Grille
            </button>
          </div>
          <Button onClick={openCreate} className="h-11">
            <Plus className="mr-2 h-4 w-4" />
            Nouvelle catégorie
          </Button>
        </div>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="mb-2 text-sm text-muted-foreground">
            Aucune catégorie. Créez-en une pour commencer.
          </p>
          <Button onClick={openCreate} className="h-11">
            <Plus className="mr-2 h-4 w-4" />
            Créer une catégorie
          </Button>
        </div>
      ) : viewMode === "list" ? (
        <IngredientCategoryList
          categories={categories}
          onReorder={handleReorder}
          onEdit={openEdit}
          onDelete={openDelete}
        />
      ) : (
        <IngredientCategoryGrid
          categories={categories}
          onReorder={handleReorder}
          onEdit={openEdit}
          onDelete={openDelete}
        />
      )}

      <FormIngredientCategory
        open={formOpen}
        onOpenChange={setFormOpen}
        mode={formMode}
        category={formCategory}
        onSuccess={() => setFormOpen(false)}
      />

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Supprimer « {deleteCategory?.name} » ?
            </DialogTitle>
            <DialogDescription>
              {deleteIsBlocked
                ? `Cette catégorie contient ${deleteCategory?.ingredientCount} ingrédient(s). Réaffectez-les avant de supprimer.`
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