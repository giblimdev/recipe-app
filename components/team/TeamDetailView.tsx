/*
path :           components/team/TeamDetailView.tsx
tag :            ["team", "detail", "view", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue client de la fiche détaillée. Sections :
                 - Header avec back + delete
                 - TeamDetails (édition inline)
                 - Section Menus (liste + CTA "Gérer les menus")
                 - Dialog de confirmation suppression

                 ⚠️ Bouton "Gérer les menus" : <Link> stylé directement
                 (Button n'a pas asChild → pas de Radix Slot dans le projet).
                 Le style reprend celui d'un Button variant="outline".

userStories :    ["*en tant qu'utilisateur je veux voir et gérer un établissement",
                  "*en tant qu'utilisateur je veux voir les menus de l'établissement"]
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
import { Trash2, ArrowLeft, UtensilsCrossed, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TeamDetails } from "@/components/team/TeamDetails";
import { deleteTeamAction } from "@/actions/team/actions";
import type { TeamMenuRef, TeamRow } from "@/lib/team/types";

export type TeamDetailViewProps = {
  workspaceId: string;
  workspaceName: string;
  team: TeamRow;
  menus: TeamMenuRef[];
};

export function TeamDetailView({
  workspaceId,
  workspaceName,
  team,
  menus,
}: TeamDetailViewProps) {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const deleteIsBlocked = team.menuCount > 0;

  const handleConfirmDelete = async () => {
    setDeleting(true);
    const result = await deleteTeamAction(team.id, workspaceId);
    setDeleting(false);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    toast.success(`Établissement « ${team.name} » supprimé.`);
    router.push(`/business/workspaces/${workspaceId}/teams`);
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <Link
            href={`/business/workspaces/${workspaceId}/teams`}
            aria-label="Retour à la liste"
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-semibold sm:text-2xl">{team.name}</h1>
            <p className="text-sm text-muted-foreground">
              Workspace : {workspaceName}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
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

      <TeamDetails workspaceId={workspaceId} team={team} />

      {/* Section Menus */}
      <section className="rounded-lg border p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-medium uppercase text-muted-foreground">
            Menus ({team.menuCount})
          </h2>
          {/* ⚠️ Link stylé en Button outline — Button n'a pas asChild */}
          <Link
            href={`/business/workspaces/${workspaceId}/teams/${team.id}/menus`}
            className="inline-flex h-11 items-center gap-2 rounded-md border bg-background px-4 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <UtensilsCrossed className="h-4 w-4" />
            Gérer les menus
          </Link>
        </div>

        {menus.length === 0 ? (
          <p className="text-sm italic text-muted-foreground">
            Aucun menu pour cet établissement.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {menus.map((m) => (
              <li
                key={m.id}
                className="flex items-center justify-between rounded-md border p-3"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{m.name}</span>
                  <Badge
                    variant={m.status === "ACTIVE" ? "default" : "secondary"}
                    className="text-xs"
                  >
                    {m.status === "ACTIVE" ? "Actif" : "Archivé"}
                  </Badge>
                </div>
                <Link
                  href={`/business/workspaces/${workspaceId}/menus/${m.id}`}
                  aria-label={`Voir ${m.name}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-muted"
                >
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Dialog suppression */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer « {team.name} » ?</DialogTitle>
            <DialogDescription>
              {deleteIsBlocked
                ? `Cet établissement contient ${team.menuCount} menu(s). Supprimez-les ou réaffectez-les avant de supprimer.`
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