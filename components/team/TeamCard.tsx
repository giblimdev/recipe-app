/*
path :           components/team/TeamCard.tsx
tag :            ["team", "card", "client", "accent", "amber"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Carte compacte d'une Team : nom, description, statut badge,
                 count menus, actions. Surface colorée via CardSurface
                 tone="amber" (aligné sur WorkspaceDetailView → Établissements).

userStories :    ["*en tant qu'utilisateur je veux voir une carte compacte d'un établissement"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import Link from "next/link";
import { Pencil, Trash2, ExternalLink, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CardSurface } from "@/components/shared/AccentCard";
import type { TeamRow } from "@/lib/team/types";

export type TeamCardProps = {
  workspaceId: string;
  team: TeamRow;
  onEdit: (team: TeamRow) => void;
  onDelete: (team: TeamRow) => void;
};

export function TeamCard({ workspaceId, team, onEdit, onDelete }: TeamCardProps) {
  return (
    <CardSurface tone="amber" className="flex h-full flex-col gap-3 p-4">
      <div>
        <div className="flex items-start justify-between gap-2">
          <span className="truncate font-medium">{team.name}</span>
          <Badge
            variant={team.status === "ACTIVE" ? "default" : "secondary"}
            className="shrink-0"
          >
            {team.status === "ACTIVE" ? "Actif" : "Archivé"}
          </Badge>
        </div>
        {team.description && (
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
            {team.description}
          </p>
        )}
      </div>

      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <UtensilsCrossed className="h-3 w-3" />
        <span>
          {team.menuCount} menu{team.menuCount > 1 ? "s" : ""}
        </span>
      </div>

      <div className="mt-auto flex items-center justify-end gap-1">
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
    </CardSurface>
  );
}