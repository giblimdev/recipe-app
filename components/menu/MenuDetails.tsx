/*
path :           components/menu/MenuDetails.tsx
tag :            ["menu", "detail", "inline-edit", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue lecture seule + édition inline pour un menu.
                 Le statut est géré par MenuActions (pas ici).
                 Sections : nom, description, métadonnées.

userStories :    ["*en tant qu'utilisateur je veux modifier les infos d'un menu en inline"]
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
import { updateMenuAction } from "@/actions/menu/actions";
import type { MenuRow } from "@/lib/menu/types";

export type MenuDetailsProps = {
  workspaceId: string;
  teamId: string;
  menu: MenuRow;
};

function formatDate(d: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);
}

export function MenuDetails({ workspaceId, teamId, menu }: MenuDetailsProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editName, setEditName] = useState(menu.name);
  const [editDescription, setEditDescription] = useState(
    menu.description ?? "",
  );

  const startEdit = () => {
    setEditName(menu.name);
    setEditDescription(menu.description ?? "");
    setEditing(true);
  };

  const save = async () => {
    setSubmitting(true);
    const result = await updateMenuAction(menu.id, workspaceId, teamId, {
      name: editName,
      description: editDescription || undefined,
      status: menu.status,
    });
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    toast.success(`Menu « ${editName} » mis à jour.`);
    setEditing(false);
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end gap-2">
        {!editing ? (
          <Button
            type="button"
            variant="outline"
            onClick={startEdit}
            className="h-11"
          >
            <Pencil className="mr-2 h-4 w-4" />
            Modifier les infos
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditing(false)}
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

      <section className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Informations
        </h2>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase text-muted-foreground">Nom</dt>
            <dd className="mt-1">
              {!editing ? (
                <span className="text-sm font-medium">{menu.name}</span>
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
            <dt className="text-xs uppercase text-muted-foreground">
              Description
            </dt>
            <dd className="mt-1">
              {!editing ? (
                <span className="text-sm">
                  {menu.description ?? (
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

      <section className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Métadonnées
        </h2>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <dt className="text-xs uppercase text-muted-foreground">ID</dt>
            <dd className="mt-1 font-mono text-xs break-all">{menu.id}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Créé le
            </dt>
            <dd className="mt-1 text-sm">{formatDate(menu.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Modifié le
            </dt>
            <dd className="mt-1 text-sm">{formatDate(menu.updatedAt)}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}