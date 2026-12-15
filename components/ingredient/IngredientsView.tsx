/*
path :           components/ingredient/IngredientsView.tsx
tag :            ["ingredient", "view", "wrapper", "client", "header", "json-import"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Wrapper client de la page liste. Gère :
                 - BusinessPageHeader (titre, description, breadcrumb, CTA
                   "Nouvel ingrédient" + "Importer JSON") ;
                 - toggle liste/grille (state local) ;
                 - recherche debouncée (filtre nom + description) ;
                 - filtres (catégorie, allergène) — combinables ;
                 - modale IngredientForm (create/edit) ;
                 - modale IngredientJsonImportDialog (import JSON en masse) ;
                 - dialog de confirmation suppression ;
                 - handler onReorder → reorderIngredientsAction.
                 État vide : CTA "Créer un ingrédient".
                 Layout cohérent avec WorkspaceDetailView : contenu dans un
                 wrapper `p-4 sm:p-6`.

                 ⚠️ Filtre "Inclure archivés" NON implémenté (pas de champ
                 status dans le schéma Prisma actuel).

flow :           props ingredients → filtres locaux → List|Grid → modales.
                 Layout : BusinessPageHeader → wrapper p-4 sm:p-6 → toolbar →
                 états vides → List|Grid → modales.

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/components/ingredient/IngredientList.tsx", "@/components/ingredient/IngredientGrid.tsx", "@/components/ingredient/IngredientForm.tsx", "@/components/ingredient/IngredientJsonImportDialog.tsx", "@/components/shared/BusinessPageHeader.tsx", "@/actions/ingredient/actions.ts"]
imports :        ["react", "next/navigation", "sonner", "lucide-react", "@/components/ui/button", "@/components/ui/input", "@/components/ui/dialog", "@/components/shared/BusinessPageHeader", "@/components/ingredient/IngredientList", "@/components/ingredient/IngredientGrid", "@/components/ingredient/IngredientForm", "@/components/ingredient/IngredientJsonImportDialog", "@/actions/ingredient/actions", "@/lib/ingredient/types"]
exports :        ["IngredientsView"]
useBy :          ["@/app/business/workspaces/[workspaceId]/ingredients/page.tsx"]

userStories :    ["*en tant qu'utilisateur je veux basculer entre liste et grille",
                  "*en tant qu'utilisateur je veux rechercher et filtrer mes ingrédients",
                  "*en tant qu'utilisateur je veux créer/éditer/supprimer/réordonner mes ingrédients",
                  "*en tant qu'utilisateur je veux importer plusieurs ingrédients en masse via JSON"]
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
import { IngredientList } from "@/components/ingredient/IngredientList";
import { IngredientGrid } from "@/components/ingredient/IngredientGrid";
import { IngredientForm } from "@/components/ingredient/IngredientForm";
import { IngredientJsonImportDialog } from "@/components/ingredient/IngredientJsonImportDialog";
import { 
  deleteIngredientAction,
  reorderIngredientsAction,
} from "@/actions/ingredient/actions";
import type {
  IngredientRef,
  IngredientRow,
} from "@/lib/ingredient/types";

export type IngredientsViewProps = {
  workspaceId: string;
  workspaceName: string;
  ingredients: IngredientRow[];
  allergens: IngredientRef[];
  categories: IngredientRef[];
};

type ViewMode = "list" | "grid";

export function IngredientsView({
  workspaceId,
  workspaceName,
  ingredients,
  allergens,
  categories,
}: IngredientsViewProps) {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<ViewMode>("list");

  // Recherche debouncée
  const [searchInput, setSearchInput] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setSearchDebounced(searchInput), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  // Filtres
  const [filterCategory, setFilterCategory] = useState<string>("");
  const [filterAllergen, setFilterAllergen] = useState<string>("");

  // Modale form
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [formIngredient, setFormIngredient] = useState<
    IngredientRow | undefined
  >(undefined);

  // Modale import JSON
  const [importOpen, setImportOpen] = useState(false);

  // Dialog delete
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteIngredient, setDeleteIngredient] = useState<
    IngredientRow | undefined
  >(undefined);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = searchDebounced.trim().toLowerCase();
    return ingredients.filter((i) => {
      if (q) {
        const hay = `${i.name} ${i.description ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filterCategory) {
        if (!i.categories.some((c) => c.id === filterCategory)) return false;
      }
      if (filterAllergen) {
        if (!i.allergens.some((a) => a.id === filterAllergen)) return false;
      }
      return true;
    });
  }, [ingredients, searchDebounced, filterCategory, filterAllergen]);

  const openCreate = () => {
    setFormMode("create");
    setFormIngredient(undefined);
    setFormOpen(true);
  };
  const openEdit = (ingredient: IngredientRow) => {
    setFormMode("edit");
    setFormIngredient(ingredient);
    setFormOpen(true);
  };
  const openDelete = (ingredient: IngredientRow) => {
    setDeleteIngredient(ingredient);
    setDeleteOpen(true);
  };

  const handleReorder = async (next: IngredientRow[]) => {
    const payload = next.map((c, index) => ({
      id: c.id,
      displayOrder: index,
    }));
    const result = await reorderIngredientsAction(workspaceId, payload);
    if (!result.success) toast.error(result.error.message);
  };

  const handleConfirmDelete = async () => {
    if (!deleteIngredient) return;
    setDeleting(true);
    const result = await deleteIngredientAction(
      deleteIngredient.id,
      workspaceId,
    );
    setDeleting(false);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }
    toast.success(`Ingrédient « ${deleteIngredient.name} » supprimé.`);
    setDeleteOpen(false);
    setDeleteIngredient(undefined);
  };

  const clearFilters = () => {
    setSearchInput("");
    setFilterCategory("");
    setFilterAllergen("");
  };
  const hasFilters =
    searchInput.length > 0 || filterCategory !== "" || filterAllergen !== "";

  return (
    <div className="flex flex-col">
      <BusinessPageHeader
        title="Ingrédients"
        description={`Ingrédients du workspace « ${workspaceName} »`}
        breadcrumb={[
          { label: "Workspaces", href: "/business/workspaces" },
          {
            label: workspaceName,
            href: `/business/workspaces/${workspaceId}`,
          },
          { label: "Ingrédients" },
        ]}
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setImportOpen(true)}
              className="h-11"
            >
              <FileJson className="mr-2 h-4 w-4" />
              Importer JSON
            </Button>
            <Button onClick={openCreate} className="h-11">
              <Plus className="mr-2 h-4 w-4" />
              Nouvel ingrédient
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
              placeholder="Rechercher un ingrédient…"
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
            aria-label="Filtrer par catégorie"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="h-11 rounded-md border bg-background px-3 text-sm"
          >
            <option value="">Toutes les catégories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Filtrer par allergène"
            value={filterAllergen}
            onChange={(e) => setFilterAllergen(e.target.value)}
            className="h-11 rounded-md border bg-background px-3 text-sm"
          >
            <option value="">Tous les allergènes</option>
            {allergens.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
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

        {ingredients.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center">
            <p className="mb-2 text-sm text-muted-foreground">
              Aucun ingrédient. Créez-en un pour commencer.
            </p>
            <Button onClick={openCreate} className="h-11">
              <Plus className="mr-2 h-4 w-4" />
              Créer un ingrédient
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
          <IngredientList
            workspaceId={workspaceId}
            ingredients={filtered}
            onReorder={handleReorder}
            onEdit={openEdit}
            onDelete={openDelete}
          />
        ) : (
          <IngredientGrid
            workspaceId={workspaceId}
            ingredients={filtered}
            onReorder={handleReorder}
            onEdit={openEdit}
            onDelete={openDelete}
          />
        )}
      </div>

      <IngredientForm
        open={formOpen}
        onOpenChange={setFormOpen}
        mode={formMode}
        workspaceId={workspaceId}
        ingredient={formIngredient}
        allergens={allergens}
        categories={categories}
        onSuccess={() => setFormOpen(false)}
      />

      <IngredientJsonImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        workspaceId={workspaceId}
        onImported={() => router.refresh()}
      />

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Supprimer « {deleteIngredient?.name} » ?
            </DialogTitle>
            <DialogDescription>
              Cette action est irréversible. Les recettes qui utilisent cet
              ingrédient conserveront son nom en cache mais le lien sera rompu.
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