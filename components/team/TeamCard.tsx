/*
path :           components/team/TeamCard.tsx
tag :            ["team", "card", "client", "accent", "amber", "polish"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Carte compacte d'une Team. Surface colorée via CardSurface
                 tone="amber" (aligné sur WorkspaceDetailView → Établissements).
                 Design hiérarchisé aligné sur RecipeCard / IngredientCard /
                 MenuCard :
                 - Header : titre (h3 sémantique) + status badge (top-right).
                 - Description (2 lignes max) en muted.
                 - Meta-row : compteur de menus (icône + texte).
                 - Footer meta séparé par une bordure pointillée (mt-auto).
                 - Actions : Voir / Modifier / Supprimer alignées à droite.

                 Améliorations vs version précédente :
                 - Titre en `<h3>` (sémantique + taille `text-base`).
                 - `min-w-0 flex-1` sur le wrapper titre → troncature fiable.
                 - Bordure pointillée au-dessus du footer (`border-t
                   border-dashed pt-2`).
                 - `size-X` au lieu de `h-X w-X` (Tailwind v4).
                 - `aria-hidden="true"` sur les icônes décoratives.
                 - `leading-tight` sur le titre pour un meilleur rendu
                   multi-lignes.

flow :           team → CardSurface tone="amber" → header / meta / footer / actions.

ecosystem :      Team = [...]
relatedFiles :   ["@/components/shared/AccentCard.tsx", "@/lib/team/types.ts"]
imports :        ["next/link", "lucide-react", "@/components/ui/button", "@/components/ui/badge", "@/components/shared/AccentCard", "@/lib/team/types"]
exports :        ["TeamCard", "TeamCardProps"]
useBy :          ["@/components/team/TeamGrid.tsx"]

userStories :    ["*en tant qu'utilisateur je veux voir une carte compacte et lisible de mon établissement"]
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
      {/* Header : titre + status badge */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold leading-tight">
            {team.name}
          </h3>
          {team.description && (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
              {team.description}
            </p>
          )}
        </div>
        <Badge
          variant={team.status === "ACTIVE" ? "default" : "secondary"}
          className="shrink-0"
        >
          {team.status === "ACTIVE" ? "Actif" : "Archivé"}
        </Badge>
      </div>

      {/* Meta-row : compteur de menus */}
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <UtensilsCrossed className="size-3" aria-hidden="true" />
        <span>
          {team.menuCount} menu{team.menuCount > 1 ? "s" : ""}
        </span>
      </div>

      {/* Footer meta séparé + actions */}
      <div className="mt-auto flex items-center justify-end gap-1 border-t border-dashed pt-2">
        <Link
          href={`/business/workspaces/${workspaceId}/teams/${team.id}`}
          aria-label={`Voir ${team.name}`}
          className="inline-flex size-11 items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ExternalLink className="size-4" aria-hidden="true" />
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11"
          onClick={() => onEdit(team)}
          aria-label={`Modifier ${team.name}`}
        >
          <Pencil className="size-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11 text-destructive hover:text-destructive"
          onClick={() => onDelete(team)}
          aria-label={`Supprimer ${team.name}`}
        >
          <Trash2 className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </CardSurface>
  );
}