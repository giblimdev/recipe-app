/*
path :           components/menu/MenusView.tsx
tag :            ["menu", "view", "wrapper", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Wrapper client de la page liste. Gère :
                 - toggle liste/grille ;
                 - recherche debouncée ;
                 - filtre statut ;
                 - modale MenuForm (create/edit) ;
                 - dialog suppression (bloquant si sectionCount > 0) ;
                 - handler onReorder → reorderMenusAction.

userStories :    ["*en tant qu'utilisateur je veux gérer les menus de mon établissement"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useMemo, useState, useEffect } from "react";
import { toast } from "sonner";
import { Plus, Search, X, ArrowLeft } from "lucide-react";
import Link from "next/link";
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
import { MenuList } from "@/components/menu/MenuList";
import { MenuGrid } from "@/components/menu/MenuGrid";
import { MenuForm } from "@/components/menu/MenuForm";
import {
  deleteMenuAction,
  reorderMenusAction,
} from "@/actions/menu/actions";
import type { MenuRow } from "@/lib/menu/types";

export type MenusViewProps = {
  workspaceId: string;
  workspaceName: string;
  teamId: string;
  teamName: string;
  menus: MenuRow[];
};

type ViewMode = "list" | "grid";

export function MenusView({
  workspaceId,
  workspaceName,
  teamId,
  teamName,
  menus,
}: MenusViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("list");

  const [searchInput, setSearchInput] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setSearchDebounced(searchInput), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const [filterStatus, setFilterStatus] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [formMenu, setFormMenu] = useState<MenuRow | undefined>(undefined);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteMenu, setDeleteMenu] = useState<MenuRow | undefined>(undefined);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = searchDebounced.trim().toLowerCase();
    return menus.filter((m) => {
      if (q) {
        const hay = `${m.name} ${m.description ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filterStatus && m.status !== filterStatus) return false;
      return true;
    });
  }, [menus, searchDebounced, filterStatus]);

  const openCreate = () => {
    setFormMode("create");
    setFormMenu(undefined);
    setFormOpen(true);
  };
  const openEdit = (menu: MenuRow) => {
    setFormMode("edit");
    setFormMenu(menu);
    setFormOpen(true);
  };
  const openDelete = (menu: MenuRow) => {
    setDeleteMenu(menu);
    setDeleteOpen(true);
  };

  const handleReorder = async (next: MenuRow[]) => {
    const payload = next.map((m, index) => ({
      id: m.id,
      displayOrder: index,
    }));
    const result = await reorderMenusAction(workspaceId, teamId, payload);
    if (!result.success) toast.error(result.error.message);
  };

  const confirmDelete = async () => {
    if (!deleteMenu) return;
    setDeleting(true);
    const result = await deleteMenuAction(deleteMenu.id, workspaceId, teamId);
    setDeleting(false);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }
    toast.success(`Menu « ${deleteMenu.name} » supprimé.`);
    setDeleteOpen(false);
    setDeleteMenu(undefined);
  };

  const clearFilters = () => {
    setSearchInput("");
    setFilterStatus("");
  };
  const hasFilters = searchInput.length > 0 || filterStatus !== "";
  const deleteIsBlocked = (deleteMenu?.sectionCount ?? 0) > 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Link
            href={`/business/workspaces/${workspaceId}/teams/${teamId}`}
            aria-label="Retour à l'établissement"
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-semibold sm:text-2xl">Menus</h1>
            <p className="text-sm text-muted-foreground">
              {teamName} — {workspaceName}
            </p>
          </div>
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
            Nouveau menu
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            inputMode="search"
            placeholder="Rechercher un menu…"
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
          <option value="ACTIVE">Publié</option>
          <option value="ARCHIVED">Archivé</option>
        </select>
        {hasFilters && (
          <Button variant="ghost" onClick={clearFilters} className="h-11">
            Réinitialiser
          </Button>
        )}
      </div>

      {menus.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="mb-2 text-sm text-muted-foreground">
            Aucun menu. Créez-en un pour commencer.
          </p>
          <Button onClick={openCreate} className="h-11">
            <Plus className="mr-2 h-4 w-4" />
            Créer un menu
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
        <MenuList
          workspaceId={workspaceId}
          teamId={teamId}
          menus={filtered}
          onReorder={handleReorder}
          onEdit={openEdit}
          onDelete={openDelete}
        />
      ) : (
        <MenuGrid
          workspaceId={workspaceId}
          teamId={teamId}
          menus={filtered}
          onReorder={handleReorder}
          onEdit={openEdit}
          onDelete={openDelete}
        />
      )}

      <MenuForm
        open={formOpen}
        onOpenChange={setFormOpen}
        mode={formMode}
        workspaceId={workspaceId}
        teamId={teamId}
        menu={formMenu}
        onSuccess={() => setFormOpen(false)}
      />

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer « {deleteMenu?.name} » ?</DialogTitle>
            <DialogDescription>
              {deleteIsBlocked
                ? `Ce menu contient ${deleteMenu?.sectionCount} catégorie(s). Supprimez-les avant de supprimer le menu.`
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
              onClick={confirmDelete}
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