/*
path :           components/ingredient-category/IngredientCategoryDetailView.tsx
tag :            ["ingredient-category", "detail", "view", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue client de la fiche détaillée. Sections :
                 - Informations (nom, description)
                 - Ingrédients rattachés (CategoryIngredientsList)
                 - Métadonnées (id, dates)
                 Actions : Modifier (modale) / Supprimer (dialog bloquant).
                 Après suppression : router.push vers la liste + refresh.

flow :           props category+ingredients → sections → modales.

ecosystem :      IngredientCategory = [...]
relatedFiles :   ["@/components/ingredient-category/CategoryIngredientsList.tsx", "@/components/ingredient-category/FormIngredientCategory.tsx", "@/actions/ingredient-category/actions.ts"]
imports :        ["next/navigation", "react", "sonner", "lucide-react", "@/components/ui/button", "@/components/ui/dialog", "@/components/ingredient-category/CategoryIngredientsList", "@/components/ingredient-category/FormIngredientCategory", "@/actions/ingredient-category/actions", "@/lib/ingredient-category/types"]
exports :        ["IngredientCategoryDetailView"]
useBy :          ["@/app/superadmin/ingredient-categories/[catIngId]/page.tsx"]

userStories :    ["*en tant que super admin je veux voir et modifier une catégorie depuis sa fiche",
                  "*en tant que super admin je veux supprimer une catégorie vide depuis sa fiche"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Pencil, Trash2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CategoryIngredientsList } from "@/components/ingredient-category/CategoryIngredientsList";
import { FormIngredientCategory } from "@/components/ingredient-category/FormIngredientCategory";
import { deleteIngredientCategoryAction } from "@/actions/ingredient-category/actions";
import type {
  IngredientCategoryRow,
  IngredientSummary,
} from "@/lib/ingredient-category/types";

export type IngredientCategoryDetailViewProps = {
  category: IngredientCategoryRow;
  ingredients: IngredientSummary[];
};

export function IngredientCategoryDetailView({
  category,
  ingredients,
}: IngredientCategoryDetailViewProps) {
  const router = useRouter();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const deleteIsBlocked = category.ingredientCount > 0;

  const handleConfirmDelete = async () => {
    setDeleting(true);
    const result = await deleteIngredientCategoryAction(category.id);
    setDeleting(false);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    toast.success(`Catégorie « ${category.name} » supprimée.`);
    router.push("/superadmin/ingredient-categories");
    router.refresh();
  };

  const formatDate = (d: Date) =>
    new Intl.DateTimeFormat("fr-FR", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(d);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="h-11 w-11"
            aria-label="Retour à la liste"
          >
            <Link href="/superadmin/ingredient-categories">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-xl font-semibold sm:text-2xl">
              {category.name}
            </h1>
            {category.description && (
              <p className="text-sm text-muted-foreground">
                {category.description}
              </p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setEditOpen(true)}
            className="h-11"
          >
            <Pencil className="mr-2 h-4 w-4" />
            Modifier
          </Button>
          <Button
            variant="destructive"
            onClick={() => setDeleteOpen(true)}
            className="h-11"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Supprimer
          </Button>
        </div>
      </div>

      {/* Section Informations */}
      <section className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Informations
        </h2>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase text-muted-foreground">Nom</dt>
            <dd className="mt-1 text-sm font-medium">{category.name}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Description
            </dt>
            <dd className="mt-1 text-sm">
              {category.description ?? (
                <span className="italic text-muted-foreground">
                  Aucune
                </span>
              )}
            </dd>
          </div>
        </dl>
      </section>

      {/* Section Ingrédients rattachés */}
      <section className="rounded-lg border p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-medium uppercase text-muted-foreground">
            Ingrédients rattachés ({category.ingredientCount})
          </h2>
        </div>
        <CategoryIngredientsList ingredients={ingredients} />
      </section>

      {/* Section Métadonnées */}
      <section className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Métadonnées
        </h2>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <dt className="text-xs uppercase text-muted-foreground">ID</dt>
            <dd className="mt-1 font-mono text-xs break-all">
              {category.id}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Créée le
            </dt>
            <dd className="mt-1 text-sm">{formatDate(category.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Modifiée le
            </dt>
            <dd className="mt-1 text-sm">{formatDate(category.updatedAt)}</dd>
          </div>
        </dl>
      </section>

      {/* Modale édition */}
      <FormIngredientCategory
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        category={category}
        onSuccess={() => setEditOpen(false)}
      />

      {/* Dialog suppression */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer « {category.name} » ?</DialogTitle>
            <DialogDescription>
              {deleteIsBlocked
                ? `Cette catégorie contient ${category.ingredientCount} ingrédient(s). Réaffectez-les avant de supprimer.`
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