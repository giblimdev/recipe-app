/*
path :           components/workspaces/WorkspaceDetailView.tsx
tag :            ["workspace", "detail", "client", "inline-edit", "delete", "navigation"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue client de la fiche workspace avec édition inline
                 (consultation ↔ édition en place, sans modale ni
                 FormWorkspace séparé — cf. guide §7.2). En mode consultation :
                 affiche nom, slug, statut, rôle, description, métadonnées,
                 et 3 cartes-liens cliquables vers les sous-ressources
                 (ingrédients, recettes, établissements) avec compteurs.
                 En mode édition : transforme nom, description et statut en
                 champs éditables à leur emplacement ; boutons Enregistrer /
                 Annuler. Enregistrement = PATCH partiel via
                 updateWorkspaceAction. Suppression via DeleteDialog (bloquée
                 si dépendances > 0). Bouton Supprimer visible seulement pour
                 OWNER (contrôle UI, le service revalide côté serveur).

flow :           editing state → inputs → save → updateWorkspaceAction →
                 router.refresh() ; delete → deleteWorkspaceAction →
                 router.push("/business/workspaces") ;
                 navigation → <Link> vers /business/workspaces/[id]/{ingredients,
                 recipes, teams}.

ecosystem :      Workspace = [
                   "@/actions/workspaces/actions.ts",
                   "@/app/business/workspaces/[workspaceId]/page.tsx",
                   "@/app/business/workspaces/[workspaceId]/ingredients/page.tsx",
                   "@/app/business/workspaces/[workspaceId]/recipes/page.tsx",
                   "@/app/business/workspaces/[workspaceId]/teams/page.tsx",
                   "@/app/business/workspaces/new/page.tsx",
                   "@/app/business/workspaces/page.tsx",
                   "@/components/workspaces/CreateWorkspaceForm.tsx",
                   "@/components/workspaces/WorkspaceCard.tsx",
                   "@/components/workspaces/WorkspaceDetailView.tsx",
                   "@/components/workspaces/WorkspacesView.tsx",
                   "@/lib/workspaces/queries.ts",
                   "@/lib/workspaces/schemas.ts",
                   "@/lib/workspaces/service.ts",
                   "@/lib/workspaces/types.ts",
                 ]
relatedFiles :   ["@/actions/workspaces/actions.ts", "@/components/shared/DeleteDialog.tsx", "@/components/shared/StatusBadge.tsx", "@/components/shared/BusinessPageHeader.tsx", "@/components/shared/FormField.tsx"]
imports :        ["react", "next/navigation", "next/link", "sonner", "lucide-react", "@/components/shared/BusinessPageHeader", "@/components/shared/StatusBadge", "@/components/shared/FormField", "@/components/shared/DeleteDialog", "@/components/ui/input", "@/components/ui/textarea", "@/components/ui/button", "@/actions/workspaces/actions", "@/lib/workspaces/types"]
exports :        ["WorkspaceDetailView"]
useBy :          ["@/app/business/workspaces/[workspaceId]/page.tsx"]

userStories :    ["*en tant qu'utilisateur je veux consulter et modifier les infos de mon workspace sans changer de page",
                  "*en tant qu'utilisateur je veux accéder rapidement aux ingrédients, recettes et établissements de mon workspace",
                  "*en tant qu'utilisateur je veux être averti si des dépendances bloquent la suppression"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";
// "use client" requis : état editing + save + delete + router.

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  Pencil,
  Trash2,
  Carrot,
  BookOpen,
  Store,
  ChevronRight,
} from "lucide-react";
import { BusinessPageHeader } from "@/components/shared/BusinessPageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { FormField } from "@/components/shared/FormField";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  deleteWorkspaceAction,
  updateWorkspaceAction,
} from "@/actions/workspaces/actions";
import type { WorkspaceStatus, WorkspaceSummary } from "@/lib/workspaces/types";

type WorkspaceDetailViewProps = {
  workspace: WorkspaceSummary;
};

export function WorkspaceDetailView({ workspace }: WorkspaceDetailViewProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState(workspace.name);
  const [description, setDescription] = useState(workspace.description ?? "");
  const [status, setStatus] = useState<WorkspaceStatus>(workspace.status);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const dependencyCount =
    workspace.counts.ingredients +
    workspace.counts.recipes +
    workspace.counts.teams;

  const canDelete = workspace.role === "OWNER";

  function cancelEdit() {
    setName(workspace.name);
    setDescription(workspace.description ?? "");
    setStatus(workspace.status);
    setEditing(false);
  }

  async function save() {
    setSaving(true);
    const result = await updateWorkspaceAction(workspace.id, {
      name,
      description,
      status,
    });
    setSaving(false);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    toast.success("Workspace enregistré.");
    setEditing(false);
    router.refresh();
  }

  async function handleDelete() {
    setDeleting(true);
    const result = await deleteWorkspaceAction(workspace.id);
    setDeleting(false);
    setDeleteOpen(false);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    toast.success("Workspace supprimé.");
    router.push("/business/workspaces");
  }

  return (
    <div className="flex flex-col">
      <BusinessPageHeader
        title={workspace.name}
        description={workspace.description ?? undefined}
        breadcrumb={[
          { label: "Workspaces", href: "/business/workspaces" },
          { label: workspace.name },
        ]}
        actions={
          editing ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={cancelEdit}
                disabled={saving}
                className="h-11"
              >
                Annuler
              </Button>
              <Button
                type="button"
                onClick={save}
                disabled={saving}
                aria-busy={saving}
                className="h-11"
              >
                {saving ? "Enregistrement…" : "Enregistrer"}
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditing(true)}
                className="h-11"
              >
                <Pencil className="mr-2 size-4" aria-hidden="true" />
                Modifier
              </Button>
              {canDelete && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setDeleteOpen(true)}
                  className="h-11 text-destructive hover:text-destructive"
                  aria-label="Supprimer le workspace"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              )}
            </>
          )
        }
      />

      <div className="flex flex-col gap-6 p-4 sm:p-6">
        {editing ? (
          <div className="flex max-w-2xl flex-col gap-4">
            <FormField htmlFor="edit-name" label="Nom" required>
              <Input
                id="edit-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={saving}
                className="h-11"
              />
            </FormField>
            <FormField htmlFor="edit-description" label="Description">
              <Textarea
                id="edit-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={saving}
                rows={4}
              />
            </FormField>
            <FormField htmlFor="edit-status" label="Statut">
              <select
                id="edit-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as WorkspaceStatus)}
                disabled={saving}
                className="h-11 rounded-md border bg-background px-3"
              >
                <option value="ACTIVE">Actif</option>
                <option value="ARCHIVED">Archivé</option>
              </select>
            </FormField>
          </div>
        ) : (
          <>
            <dl className="grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
              <DetailItem label="Nom" value={workspace.name} />
              <DetailItem label="Slug" value={workspace.slug} mono />
              <DetailItem
                label="Statut"
                value={
                  <StatusBadge
                    label={workspace.status === "ACTIVE" ? "Actif" : "Archivé"}
                    tone={workspace.status === "ACTIVE" ? "success" : "neutral"}
                  />
                }
              />
              <DetailItem label="Rôle" value={workspace.role} />
              <DetailItem
                label="Description"
                value={workspace.description ?? "—"}
                fullWidth
              />
            </dl>

            <div className="grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
              <ResourceLinkCard
                href={`/business/workspaces/${workspace.id}/ingredients`}
                label="Ingrédients"
                count={workspace.counts.ingredients}
                icon={<Carrot className="size-5" aria-hidden="true" />}
              />
              <ResourceLinkCard
                href={`/business/workspaces/${workspace.id}/recipes`}
                label="Recettes"
                count={workspace.counts.recipes}
                icon={<BookOpen className="size-5" aria-hidden="true" />}
              />
              <ResourceLinkCard
                href={`/business/workspaces/${workspace.id}/teams`}
                label="Établissements"
                count={workspace.counts.teams}
                icon={<Store className="size-5" aria-hidden="true" />}
              />
            </div>

            <div className="grid max-w-2xl grid-cols-1 gap-2 text-xs text-muted-foreground sm:grid-cols-2">
              <p>Créé le : {new Date(workspace.createdAt).toLocaleString("fr-FR")}</p>
              <p>Modifié le : {new Date(workspace.updatedAt).toLocaleString("fr-FR")}</p>
            </div>
          </>
        )}
      </div>

      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        resourceName={workspace.name}
        resourceType="ce workspace"
        dependencyCount={dependencyCount}
        dependencyLabel="élément(s) métier (ingrédients, recettes, équipes)"
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}

function DetailItem({
  label,
  value,
  mono = false,
  fullWidth = false,
}: {
  label: string;
  value: ReactNode;
  mono?: boolean;
  fullWidth?: boolean;
}) {
  return (
    <div className={fullWidth ? "sm:col-span-2" : ""}>
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className={`mt-1 text-sm ${mono ? "font-mono" : ""}`}>{value}</dd>
    </div>
  );
}

function ResourceLinkCard({
  href,
  label,
  count,
  icon,
}: {
  href: string;
  label: string;
  count: number;
  icon: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between rounded-md border p-4 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-md bg-muted text-muted-foreground">
          {icon}
        </span>
        <div className="flex flex-col">
          <span className="text-sm font-medium">{label}</span>
          <span className="text-xs text-muted-foreground">
            {count} élément{count > 1 ? "s" : ""}
          </span>
        </div>
      </div>
      <ChevronRight
        className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}