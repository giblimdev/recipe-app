/*
path :           components/recipe/RecipeDetailView.tsx
tag :            ["recipe", "detail", "view", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue client de la fiche détaillée. Sections :
                 - RecipeDetails (général, rendement, temps, composition,
                   instructions, allergènes, meta)
                 - RecipeCostPanel (coût calculé)
                 Actions : Modifier (modale RecipeForm) / Supprimer (dialog).

userStories :    ["*en tant qu'utilisateur je veux voir et modifier une recette"]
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
import { RecipeDetails } from "@/components/recipe/RecipeDetails";
import { RecipeCostPanel } from "@/components/recipe/RecipeCostPanel";
import { RecipeForm } from "@/components/recipe/RecipeForm";
import { deleteRecipeAction } from "@/actions/recipe/actions";
import type { RecipeRef, RecipeRow } from "@/lib/recipe/types";

export type RecipeDetailViewProps = {
  workspaceId: string;
  workspaceName: string;
  recipe: RecipeRow;
  ingredientsRef: RecipeRef[];
};

export function RecipeDetailView({
  workspaceId,
  workspaceName,
  recipe,
  ingredientsRef,
}: RecipeDetailViewProps) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    setDeleting(true);
    const result = await deleteRecipeAction(recipe.recipeid, workspaceId);
    setDeleting(false);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }
    toast.success(`Recette « ${recipe.title} » supprimée.`);
    router.push(`/business/workspaces/${workspaceId}/recipes`);
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <Link
            href={`/business/workspaces/${workspaceId}/recipes`}
            aria-label="Retour à la liste"
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-semibold sm:text-2xl">
              {recipe.title}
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

      <RecipeDetails recipe={recipe} />
      <RecipeCostPanel recipe={recipe} ingredientsRef={ingredientsRef} />

      <RecipeForm
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        workspaceId={workspaceId}
        recipe={recipe}
        ingredientsRef={ingredientsRef}
        onSuccess={() => setEditOpen(false)}
      />

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer « {recipe.title} » ?</DialogTitle>
            <DialogDescription>
              Cette action est irréversible. Les ingrédients et étapes de la
              recette seront également supprimés (cascade).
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