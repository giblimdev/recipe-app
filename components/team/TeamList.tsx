/*
path :           components/team/TeamList.tsx
tag :            ["team", "list", "dnd", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue LISTE des teams avec DnD. Wrap SortableList.
                 ⚠️ TeamRow a déjà un champ `id` → pas besoin de mapper.

userStories :    ["*en tant qu'utilisateur je veux réordonner mes établissements par drag&drop"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import Link from "next/link";
import { Pencil, Trash2, ExternalLink, UtensilsCrossed } from "lucide-react";
import { SortableList } from "@/components/dnd/SortableList";
import { DragHandle } from "@/components/dnd/DragHandle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { TeamRow } from "@/lib/team/types";

export type TeamListProps = {
  workspaceId: string;
  teams: TeamRow[];
  onReorder: (next: TeamRow[]) => void | Promise<void>;
  onEdit: (team: TeamRow) => void;
  onDelete: (team: TeamRow) => void;
};

export function TeamList({
  workspaceId,
  teams,
  onReorder,
  onEdit,
  onDelete,
}: TeamListProps) {
  const handleInternalReorder = (activeId: string, overId: string) => {
    const oldIdx = teams.findIndex((c) => c.id === activeId);
    const newIdx = teams.findIndex((c) => c.id === overId);
    if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return;

    const next = [...teams];
    const [moved] = next.splice(oldIdx, 1);
    next.splice(newIdx, 0, moved);

    return onReorder(next);
  };

  return (
    <SortableList
      items={teams}
      onReorder={handleInternalReorder}
      renderItem={(team: TeamRow) => (
        <div className="flex items-center gap-3 rounded-md border p-3">
          <DragHandle ariaLabel={`Réordonner ${team.name}`} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate font-medium">{team.name}</span>
              <Badge
                variant={team.status === "ACTIVE" ? "default" : "secondary"}
                className="shrink-0 text-xs"
              >
                {team.status === "ACTIVE" ? "Actif" : "Archivé"}
              </Badge>
            </div>
            {team.description && (
              <p className="truncate text-xs text-muted-foreground">
                {team.description}
              </p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
            <UtensilsCrossed className="h-3 w-3" />
            <span>{team.menuCount}</span>
          </div>
          <div className="flex items-center gap-1">
            <Link
              href={`/business/workspaces/${workspaceId}/teams/${team.id}`}
              aria-label={`Voir ${team.name}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <ExternalLink className="h-4 w-4" />
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-11 w-11"
              onClick={() => onEdit(team)}
              aria-label={`Modifier ${team.name}`}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-11 w-11 text-destructive"
              onClick={() => onDelete(team)}
              aria-label={`Supprimer ${team.name}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    />
  );
}