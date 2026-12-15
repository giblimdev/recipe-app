/*
path :           components/workspaces/WorkspaceCard.tsx
tag :            ["workspace", "card", "list", "grid", "presentational"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Carte présentationnelle d'un workspace (2 variantes : liste
                 compacte et grille). Affiche nom, slug (list) ou description
                 (grid), StatusBadge, compteurs ingrédients/recettes/équipes.
                 Le clic ouvre la fiche détail. Pas de bouton imbriqué dans
                 un <Link> (pattern safe). Aucune logique métier.

                 ⚠️ Route correcte : /business/workspaces/<id> (PLURIEL).

flow :           workspace → rendu conditionnel selon variant.

ecosystem :      Workspace = [...]
relatedFiles :   ["@/components/shared/StatusBadge.tsx", "@/lib/workspaces/types.ts"]
imports :        ["next/link", "lucide-react", "@/components/shared/StatusBadge", "@/lib/workspaces/types"]
exports :        ["WorkspaceCard", "WorkspaceCardProps"]
useBy :          ["@/components/workspaces/WorkspacesView.tsx"]

userStories :    ["*en tant qu'utilisateur je veux une carte lisible de chaque workspace"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import Link from "next/link";
import { Building2 } from "lucide-react";
import { StatusBadge, type StatusBadgeTone } from "@/components/shared/StatusBadge";
import type { WorkspaceSummary } from "@/lib/workspaces/types";

export type WorkspaceCardProps = {
  workspace: WorkspaceSummary;
  variant: "list" | "grid";
};

function statusTone(status: WorkspaceSummary["status"]): StatusBadgeTone {
  return status === "ACTIVE" ? "success" : "neutral";
}

function statusLabel(status: WorkspaceSummary["status"]): string {
  return status === "ACTIVE" ? "Actif" : "Archivé";
}

export function WorkspaceCard({ workspace, variant }: WorkspaceCardProps) {
  // ⚠️ PLURIEL : /business/workspaces/<id>
  const href = `/business/workspaces/${workspace.id}`;

  if (variant === "grid") {
    return (
      <Link
        href={href}
        className="flex flex-col gap-2 rounded-md border bg-card p-4 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-base font-medium">{workspace.name}</h3>
            <p className="truncate text-xs text-muted-foreground">/{workspace.slug}</p>
          </div>
          <StatusBadge label={statusLabel(workspace.status)} tone={statusTone(workspace.status)} />
        </div>
        {workspace.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {workspace.description}
          </p>
        )}
        <p className="mt-auto pt-1 text-xs text-muted-foreground">
          {workspace.counts.ingredients} ingr. · {workspace.counts.recipes} rec. · {workspace.counts.teams} équipe(s)
        </p>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-md border bg-card p-3 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
        <Building2 className="size-5 text-muted-foreground" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate font-medium">{workspace.name}</h3>
          <StatusBadge
            label={statusLabel(workspace.status)}
            tone={statusTone(workspace.status)}
          />
        </div>
        <p className="truncate text-xs text-muted-foreground">
          {workspace.description ?? `/${workspace.slug}`}
        </p>
      </div>
    </Link>
  );
}