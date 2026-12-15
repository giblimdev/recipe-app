/*
path :           components/team/TeamDetails.tsx
tag :            ["team", "detail", "inline-edit", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue lecture seule + ÉDITION INLINE (comme Workspace).
                 - Bouton "Modifier" en haut → bascule en mode édition.
                 - Champs nom + description + statut deviennent Inputs/Textarea/select
                   à leur emplacement (pas de reflow, pas de modale).
                 - Boutons "Enregistrer" / "Annuler" apparaissent.
                 - Champs non modifiables (id, slug, dates) restent en lecture.
                 - Sur succès : toast + router.refresh() pour rafraîchir les données.
                 - Sur annulation : retour au mode lecture sans appel serveur.

                 ⚠️ Slug immuable après création (spec implicite — un slug
                 qui change casserait les liens). Affiché en lecture seule
                 dans la section Métadonnées.

                 ⚠️ Pas de useEffect pour reset — le state d'édition est
                 recopié depuis `team` à chaque clic "Modifier".

userStories :    ["*en tant qu'utilisateur je veux modifier un établissement en inline"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { updateTeamAction } from "@/actions/team/actions";
import type { TeamRow, TeamStatus } from "@/lib/team/types";

export type TeamDetailsProps = {
  workspaceId: string;
  team: TeamRow;
};

function formatDate(d: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);
}

export function TeamDetails({ workspaceId, team }: TeamDetailsProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // État d'édition (recopié depuis team à chaque "Modifier")
  const [editName, setEditName] = useState(team.name);
  const [editDescription, setEditDescription] = useState(
    team.description ?? "",
  );
  const [editStatus, setEditStatus] = useState<TeamStatus>(
    team.status as TeamStatus,
  );

  const startEdit = () => {
    setEditName(team.name);
    setEditDescription(team.description ?? "");
    setEditStatus(team.status as TeamStatus);
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
  };

  const save = async () => {
    setSubmitting(true);
    const result = await updateTeamAction(team.id, workspaceId, {
      name: editName,
      description: editDescription || undefined,
      status: editStatus,
    });
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    toast.success(`Établissement « ${editName} » mis à jour.`);
    setEditing(false);
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Barre d'actions Modifier / Enregistrer-Annuler */}
      <div className="flex justify-end gap-2">
        {!editing ? (
          <Button
            type="button"
            variant="outline"
            onClick={startEdit}
            className="h-11"
          >
            <Pencil className="mr-2 h-4 w-4" />
            Modifier
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={cancelEdit}
              disabled={submitting}
              className="h-11"
            >
              Annuler
            </Button>
            <Button
              type="button"
              onClick={save}
              disabled={submitting || editName.trim() === ""}
              aria-busy={submitting}
              className="h-11"
            >
              {submitting ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </>
        )}
      </div>

      {/* Section Informations */}
      <section className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Informations
        </h2>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase text-muted-foreground">Nom</dt>
            <dd className="mt-1">
              {!editing ? (
                <span className="text-sm font-medium">{team.name}</span>
              ) : (
                <Input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  disabled={submitting}
                  className="h-11"
                  aria-label="Nom"
                />
              )}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">Statut</dt>
            <dd className="mt-1">
              {!editing ? (
                <Badge
                  variant={team.status === "ACTIVE" ? "default" : "secondary"}
                >
                  {team.status === "ACTIVE" ? "Actif" : "Archivé"}
                </Badge>
              ) : (
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as TeamStatus)}
                  disabled={submitting}
                  className="h-11 w-full rounded-md border bg-background px-3 text-sm"
                  aria-label="Statut"
                >
                  <option value="ACTIVE">Actif</option>
                  <option value="ARCHIVED">Archivé</option>
                </select>
              )}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs uppercase text-muted-foreground">
              Description
            </dt>
            <dd className="mt-1">
              {!editing ? (
                <span className="text-sm">
                  {team.description ?? (
                    <span className="italic text-muted-foreground">
                      Aucune
                    </span>
                  )}
                </span>
              ) : (
                <Textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  rows={3}
                  disabled={submitting}
                  aria-label="Description"
                />
              )}
            </dd>
          </div>
        </dl>
      </section>

      {/* Section Métadonnées */}
      <section className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Métadonnées
        </h2>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <dt className="text-xs uppercase text-muted-foreground">ID</dt>
            <dd className="mt-1 font-mono text-xs break-all">{team.id}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">Slug</dt>
            <dd className="mt-1 font-mono text-xs">{team.slug}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Créée le
            </dt>
            <dd className="mt-1 text-sm">{formatDate(team.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Modifiée le
            </dt>
            <dd className="mt-1 text-sm">{formatDate(team.updatedAt)}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}