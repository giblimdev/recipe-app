/*
path :           components/recipe/RecipesView.tsx
tag :            ["recipe", "view", "wrapper", "client", "header"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Wrapper client de la page liste. Gère :
                 - BusinessPageHeader (titre, description, breadcrumb, CTA
                   "Nouvelle recette" + "Import/Export JSON") ;
                 - toggle liste/grille ;
                 - recherche debouncée ;
                 - filtre statut (Draft/Published/Archived + "Toutes") ;
                 - modale RecipeForm (create/edit) ;
                 - dialog suppression ;
                 - bouton "Import/Export JSON" → modale RecipeJsonManager ;
                 - handler onReorder → reorderRecipesAction.
                 Layout cohérent avec WorkspaceDetailView / IngredientsView :
                 contenu dans un wrapper `p-4 sm:p-6`.

                 ⚠️ Après import réussi : router.refresh() pour re-render
                 + fermeture du dialog via onClose (passé par RecipesView).
                 En cas d'ingrédients manquants, le dialog reste ouvert
                 (RecipeJsonManager gère) pour que l'utilisateur puisse
                 copier le JSON des manquants.

flow :           props recipes → filtres locaux → List|Grid → modales.
                 Layout : BusinessPageHeader → wrapper p-4 sm:p-6 → toolbar →
                 états vides → List|Grid → modales.
                 Import : router.refresh() + setJsonOpen(false).

ecosystem :      Recipe = [...]
relatedFiles :   ["@/components/recipe/RecipeList.tsx", "@/components/recipe/RecipeGrid.tsx", "@/components/recipe/RecipeForm.tsx", "@/components/recipe/RecipeJsonManager.tsx", "@/components/shared/BusinessPageHeader.tsx", "@/actions/recipe/actions.ts"]
imports :        ["react", "next/navigation", "sonner", "lucide-react", "@/components/ui/button", "@/components/ui/input", "@/components/ui/dialog", "@/components/shared/BusinessPageHeader", "@/components/recipe/RecipeList", "@/components/recipe/RecipeGrid", "@/components/recipe/RecipeForm", "@/components/recipe/RecipeJsonManager", "@/actions/recipe/actions", "@/lib/recipe/types"]
exports :        ["RecipesView"]
useBy :          ["@/app/business/workspaces/[workspaceId]/recipes/page.tsx"]

userStories :    ["*en tant qu'utilisateur je veux basculer liste/grille, filtrer et importer/exporter mes recettes",
                  "*en tant qu'utilisateur je veux un header cohérent avec le reste de l'app",
                  "*en tant qu'utilisateur je veux que le dialog se ferme et que la liste se mette à jour après un import réussi"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Search, X, FileJson } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BusinessPageHeader } from "@/components/shared/BusinessPageHeader";
import { RecipeList } from "@/components/recipe/RecipeList";
import { RecipeGrid } from "@/components/recipe/RecipeGrid";
import { RecipeForm } from "@/components/recipe/RecipeForm";
import { RecipeJsonManager } from "@/components/recipe/RecipeJsonManager";
import {
  deleteRecipeAction,
  reorderRecipesAction,
} from "@/actions/recipe/actions";
import type { RecipeRef, RecipeRow } from "@/lib/recipe/types";

export type RecipesViewProps = {
  workspaceId: string;
  workspaceName: string;
  recipes: RecipeRow[];
  ingredients: RecipeRef[];
};

type ViewMode = "list" | "grid";

export function RecipesView({
  workspaceId,
  workspaceName,
  recipes,
  ingredients,
}: RecipesViewProps) {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [searchInput, setSearchInput] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setSearchDebounced(searchInput), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const [filterStatus, setFilterStatus] = useState("");

  // Form modal
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [formRecipe, setFormRecipe] = useState<RecipeRow | undefined>(undefined);

  // Delete dialog
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteRecipe, setDeleteRecipe] = useState<RecipeRow | undefined>(
    undefined,
  );
  const [deleting, setDeleting] = useState(false);

  // JSON modal
  const [jsonOpen, setJsonOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = searchDebounced.trim().toLowerCase();
    return recipes.filter((r) => {
      if (q) {
        const hay = `${r.title} ${r.description ?? ""} ${r.RecipeCategories.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filterStatus && r.status !== filterStatus) return false;
      return true;
    });
  }, [recipes, searchDebounced, filterStatus]);

  const openCreate = () => {
    setFormMode("create");
    setFormRecipe(undefined);
    setFormOpen(true);
  };
  const openEdit = (recipe: RecipeRow) => {
    setFormMode("edit");
    setFormRecipe(recipe);
    setFormOpen(true);
  };
  const openDelete = (recipe: RecipeRow) => {
    setDeleteRecipe(recipe);
    setDeleteOpen(true);
  };

  const handleReorder = async (next: RecipeRow[]) => {
    const payload = next.map((r, index) => ({
      id: r.recipeid,
      displayOrder: index,
    }));
    const result = await reorderRecipesAction(workspaceId, payload);
    if (!result.success) toast.error(result.error.message);
  };

  const handleConfirmDelete = async () => {
    if (!deleteRecipe) return;
    setDeleting(true);
    const result = await deleteRecipeAction(deleteRecipe.recipeid, workspaceId);
    setDeleting(false);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }
    toast.success(`Recette « ${deleteRecipe.title} » supprimée.`);
    setDeleteOpen(false);
    setDeleteRecipe(undefined);
  };

  const clearFilters = () => {
    setSearchInput("");
    setFilterStatus("");
  };
  const hasFilters = searchInput.length > 0 || filterStatus !== "";

  return (
    <div className="flex flex-col">
      <BusinessPageHeader
        title="Recettes"
        description={`Recettes du workspace « ${workspaceName} »`}
        breadcrumb={[
          { label: "Workspaces", href: "/business/workspaces" },
          {
            label: workspaceName,
            href: `/business/workspaces/${workspaceId}`,
          },
          { label: "Recettes" },
        ]}
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => setJsonOpen(true)}
              className="h-11"
            >
              <FileJson className="mr-2 h-4 w-4" />
              JSON
            </Button>
            <Button onClick={openCreate} className="h-11">
              <Plus className="mr-2 h-4 w-4" />
              Nouvelle recette
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-4 p-4 sm:p-6">
        {/* Barre de recherche + filtres + toggle mode */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              inputMode="search"
              placeholder="Rechercher une recette…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="h-11 pl-9 pr-9"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                aria-label="Effacer la recherche"
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <select
            aria-label="Filtrer par statut"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="h-11 rounded-md border bg-background px-3 text-sm"
          >
            <option value="">Tous les statuts</option>
            <option value="DRAFT">Brouillon</option>
            <option value="PUBLISHED">Publiée</option>
            <option value="ARCHIVED">Archivée</option>
          </select>
          {hasFilters && (
            <Button variant="ghost" onClick={clearFilters} className="h-11">
              Réinitialiser
            </Button>
          )}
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
        </div>

        {recipes.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center">
            <p className="mb-2 text-sm text-muted-foreground">
              Aucune recette. Créez-en une pour commencer.
            </p>
            <Button onClick={openCreate} className="h-11">
              <Plus className="mr-2 h-4 w-4" />
              Créer une recette
            </Button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center">
            <p className="mb-2 text-sm text-muted-foreground">
              Aucun résultat pour ces filtres.
            </p>
            <Button variant="outline" onClick={clearFilters} className="h-11">
              Réinitialiser les filtres
            </Button>
          </div>
        ) : viewMode === "list" ? (
          <RecipeList
            workspaceId={workspaceId}
            recipes={filtered}
            onReorder={handleReorder}
            onEdit={openEdit}
            onDelete={openDelete}
          />
        ) : (
          <RecipeGrid
            workspaceId={workspaceId}
            recipes={filtered}
            onReorder={handleReorder}
            onEdit={openEdit}
            onDelete={openDelete}
          />
        )}
      </div>

      <RecipeForm
        open={formOpen}
        onOpenChange={setFormOpen}
        mode={formMode}
        workspaceId={workspaceId}
        recipe={formRecipe}
        ingredientsRef={ingredients}
        onSuccess={() => setFormOpen(false)}
      />

      <Dialog open={jsonOpen} onOpenChange={setJsonOpen}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Import / Export JSON</DialogTitle>
            <DialogDescription>
              Exportez toutes les recettes du workspace ou importez-les en
              masse.
            </DialogDescription>
          </DialogHeader>
          <RecipeJsonManager
            workspaceId={workspaceId}
            recipes={recipes}
            onImported={() => router.refresh()}
            onClose={() => setJsonOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer « {deleteRecipe?.title} » ?</DialogTitle>
            <DialogDescription>
              Cette action est irréversible. Les ingrédients et étapes seront
              supprimés en cascade.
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