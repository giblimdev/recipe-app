/*
path :           components/ingredient/IngredientDetailView.tsx
tag :            ["ingredient", "detail", "view", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue client de la fiche détaillée. Sections :
                 - IngredientDetails (général, classification, coût, meta)
                 - "Utilisé dans les recettes" (liens vers les fiches recette)
                 Actions : Modifier (modale) / Supprimer (dialog).
                 Après suppression : router.push liste + refresh.

flow :           props ingredient+usedInRecipes → sections → modales.

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/components/ingredient/IngredientDetails.tsx", "@/components/ingredient/IngredientForm.tsx", "@/actions/ingredient/actions.ts"]
imports :        ["next/navigation", "next/link", "react", "sonner", "lucide-react", "@/components/ui/button", "@/components/ui/dialog", "@/components/ingredient/IngredientDetails", "@/components/ingredient/IngredientForm", "@/actions/ingredient/actions", "@/lib/ingredient/types"]
exports :        ["IngredientDetailView"]
useBy :          ["@/app/business/workspaces/[workspaceId]/ingredients/[ingredientId]/page.tsx"]

userStories :    ["*en tant qu'utilisateur je veux voir une fiche détaillée de mon ingrédient",
                  "*en tant qu'utilisateur je veux savoir dans quelles recettes mon ingrédient est utilisé"]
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
import { Pencil, Trash2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { IngredientDetails } from "@/components/ingredient/IngredientDetails";
import { IngredientForm } from "@/components/ingredient/IngredientForm";
import { deleteIngredientAction } from "@/actions/ingredient/actions";
import type {
  IngredientRef,
  IngredientRow,
  UsedInRecipe,
} from "@/lib/ingredient/types";

export type IngredientDetailViewProps = {
  workspaceId: string;
  workspaceName: string;
  ingredient: IngredientRow;
  usedInRecipes: UsedInRecipe[];
  allergens: IngredientRef[];
  categories: IngredientRef[];
};

export function IngredientDetailView({
  workspaceId,
  workspaceName,
  ingredient,
  usedInRecipes,
  allergens,
  categories,
}: IngredientDetailViewProps) {
  const router = useRouter();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    setDeleting(true);
    const result = await deleteIngredientAction(ingredient.id, workspaceId);
    setDeleting(false);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }
    toast.success(`Ingrédient « ${ingredient.name} » supprimé.`);
    router.push(`/business/workspaces/${workspaceId}/ingredients`);
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <Link
            href={`/business/workspaces/${workspaceId}/ingredients`}
            aria-label="Retour à la liste"
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-semibold sm:text-2xl">
              {ingredient.name}
            </h1>
            <p className="text-sm text-muted-foreground">
              Workspace : {workspaceName}
            </p>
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

      <IngredientDetails ingredient={ingredient} />

      <section className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Utilisé dans les recettes ({usedInRecipes.length})
        </h2>
        {usedInRecipes.length === 0 ? (
          <p className="text-sm italic text-muted-foreground">
            Cet ingrédient n&apos;est utilisé dans aucune recette.
          </p>
        ) : (
          <ul className="flex flex-col gap-1">
            {usedInRecipes.map((r) => (
              <li key={r.recipeId}>
                {r.workspaceId === workspaceId ? (
                  <Link
                    href={`/business/workspaces/${workspaceId}/recipes/${r.recipeId}`}
                    className="text-sm text-primary hover:underline"
                  >
                    {r.title}
                  </Link>
                ) : (
                  <span className="text-sm text-muted-foreground">
                    {r.title} (autre workspace)
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <IngredientForm
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        workspaceId={workspaceId}
        ingredient={ingredient}
        allergens={allergens}
        categories={categories}
        onSuccess={() => setEditOpen(false)}
      />

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer « {ingredient.name} » ?</DialogTitle>
            <DialogDescription>
              {usedInRecipes.length > 0
                ? `Cet ingrédient est utilisé dans ${usedInRecipes.length} recette(s). Les recettes conserveront son nom en cache mais le lien sera rompu.`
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
              disabled={deleting}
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