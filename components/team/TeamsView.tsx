/*
path :           components/team/TeamsView.tsx
tag :            ["team", "view", "wrapper", "client", "header"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Wrapper client de la page liste. Gère :
                 - BusinessPageHeader (titre, description, breadcrumb,
                   icône Store, tone amber, CTA "Nouvel établissement") ;
                 - toggle liste/grille ;
                 - recherche debouncée ;
                 - filtre statut (ACTIVE / ARCHIVED) ;
                 - tri (manuel, nom, date) — DnD activé uniquement en mode manuel ;
                 - modale TeamForm (create only) ;
                 - dialog suppression (bloquant si menuCount > 0) ;
                 - handler onReorder → reorderTeamsAction.
                 Layout cohérent avec WorkspaceDetailView / IngredientsView /
                 RecipesView : contenu dans un wrapper `p-4 sm:p-6`.

flow :           props teams → filtres locaux → List|Grid → modales.
                 Layout : BusinessPageHeader → wrapper p-4 sm:p-6 → toolbar →
                 bannière DnD désactivé → états vides → List|Grid → modales.

ecosystem :      Team = [...]
relatedFiles :   ["@/components/team/TeamList.tsx", "@/components/team/TeamGrid.tsx", "@/components/team/TeamForm.tsx", "@/components/shared/BusinessPageHeader.tsx", "@/actions/team/actions.ts"]
imports :        ["react", "sonner", "lucide-react", "@/components/ui/button", "@/components/ui/input", "@/components/ui/badge", "@/components/ui/dialog", "@/components/shared/BusinessPageHeader", "@/components/team/TeamList", "@/components/team/TeamGrid", "@/components/team/TeamForm", "@/actions/team/actions", "@/lib/team/types"]
exports :        ["TeamsView"]
useBy :          ["@/app/business/workspaces/[workspaceId]/teams/page.tsx"]

userStories :    ["*en tant qu'utilisateur je veux gérer mes établissements",
                  "*en tant qu'utilisateur je veux un header cohérent avec le reste de l'app"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useMemo, useState, useEffect } from "react";
import { toast } from "sonner";
import { Plus, Search, X, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BusinessPageHeader } from "@/components/shared/BusinessPageHeader";
import { TeamList } from "@/components/team/TeamList";
import { TeamGrid } from "@/components/team/TeamGrid";
import { TeamForm } from "@/components/team/TeamForm";
import {
  deleteTeamAction,
  reorderTeamsAction,
} from "@/actions/team/actions";
import type { TeamRow } from "@/lib/team/types";

export type TeamsViewProps = {
  workspaceId: string;
  workspaceName: string;
  teams: TeamRow[];
};

type ViewMode = "list" | "grid";
type SortBy = "displayOrder" | "name" | "createdAt";

export function TeamsView({
  workspaceId,
  workspaceName,
  teams,
}: TeamsViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [sortBy, setSortBy] = useState<SortBy>("displayOrder");

  const [searchInput, setSearchInput] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setSearchDebounced(searchInput), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const [filterStatus, setFilterStatus] = useState("");

  const [formOpen, setFormOpen] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTeam, setDeleteTeam] = useState<TeamRow | undefined>(undefined);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = searchDebounced.trim().toLowerCase();
    let result = teams.filter((t) => {
      if (q) {
        const hay = `${t.name} ${t.description ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filterStatus && t.status !== filterStatus) return false;
      return true;
    });

    // Tri
    if (sortBy === "name") {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "createdAt") {
      result = [...result].sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      );
    }
    // sortBy === "displayOrder" → conserve l'ordre du tableau (DnD)

    return result;
  }, [teams, searchDebounced, filterStatus, sortBy]);

  const openCreate = () => setFormOpen(true);
  const openDelete = (team: TeamRow) => {
    setDeleteTeam(team);
    setDeleteOpen(true);
  };

  const handleReorder = async (next: TeamRow[]) => {
    const payload = next.map((t, index) => ({
      id: t.id,
      displayOrder: index,
    }));
    const result = await reorderTeamsAction(workspaceId, payload);
    if (!result.success) toast.error(result.error.message);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTeam) return;
    setDeleting(true);
    const result = await deleteTeamAction(deleteTeam.id, workspaceId);
    setDeleting(false);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }
    toast.success(`Établissement « ${deleteTeam.name} » supprimé.`);
    setDeleteOpen(false);
    setDeleteTeam(undefined);
  };

  const clearFilters = () => {
    setSearchInput("");
    setFilterStatus("");
  };
  const hasFilters = searchInput.length > 0 || filterStatus !== "";
  const dndDisabled = sortBy !== "displayOrder";

  return (
    <div className="flex flex-col">
      <BusinessPageHeader
        title="Établissements"
        description={`Établissements du workspace « ${workspaceName} »`}
        breadcrumb={[
          { label: "Workspaces", href: "/business/workspaces" },
          {
            label: workspaceName,
            href: `/business/workspaces/${workspaceId}`,
          },
          { label: "Établissements" },
        ]}
        icon={<Store className="size-5" />}
        tone="amber"
        actions={
          <Button onClick={openCreate} className="h-11">
            <Plus className="mr-2 h-4 w-4" />
            Nouvel établissement
          </Button>
        }
      />

      <div className="flex flex-col gap-4 p-4 sm:p-6">
        {/* Barre de recherche + filtres + tri + toggle mode */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              inputMode="search"
              placeholder="Rechercher un établissement…"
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
            <option value="ACTIVE">Actif</option>
            <option value="ARCHIVED">Archivé</option>
          </select>
          <select
            aria-label="Trier par"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortBy)}
            className="h-11 rounded-md border bg-background px-3 text-sm"
          >
            <option value="displayOrder">Manuel (DnD)</option>
            <option value="name">Nom (A-Z)</option>
            <option value="createdAt">Date de création</option>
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

        {dndDisabled && (
          <Badge variant="outline" className="self-start">
            Tri auto actif — DnD désactivé
          </Badge>
        )}

        {teams.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center">
            <p className="mb-2 text-sm text-muted-foreground">
              Aucun établissement. Créez-en un pour commencer.
            </p>
            <Button onClick={openCreate} className="h-11">
              <Plus className="mr-2 h-4 w-4" />
              Créer un établissement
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
          <TeamList
            workspaceId={workspaceId}
            teams={filtered}
            onReorder={dndDisabled ? async () => {} : handleReorder}
            onEdit={(t) => {
              // En vue liste → clic "Modifier" ouvre la fiche détail (édition inline).
              window.location.href = `/business/workspaces/${workspaceId}/teams/${t.id}`;
            }}
            onDelete={openDelete}
          />
        ) : (
          <TeamGrid
            workspaceId={workspaceId}
            teams={filtered}
            onReorder={dndDisabled ? async () => {} : handleReorder}
            onEdit={(t) => {
              window.location.href = `/business/workspaces/${workspaceId}/teams/${t.id}`;
            }}
            onDelete={openDelete}
          />
        )}
      </div>

      <TeamForm
        open={formOpen}
        onOpenChange={setFormOpen}
        workspaceId={workspaceId}
        onSuccess={() => setFormOpen(false)}
      />

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Supprimer « {deleteTeam?.name} » ?
            </DialogTitle>
            <DialogDescription>
              {(deleteTeam?.menuCount ?? 0) > 0
                ? `Cet établissement contient ${deleteTeam?.menuCount} menu(s). Supprimez-les ou réaffectez-les avant de supprimer.`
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
              disabled={deleting || (deleteTeam?.menuCount ?? 0) > 0}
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