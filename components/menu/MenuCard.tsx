/*
path :           components/menu/MenuCard.tsx
tag :            ["menu", "card", "client", "accent", "violet"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Carte compacte d'un Menu : nom, description, statut badge,
                 count sections, actions. Surface colorée via CardSurface
                 tone="violet" (aligné sur WorkspaceDetailView → Menus).

userStories :    ["*en tant qu'utilisateur je veux voir une carte compacte de mon menu"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import Link from "next/link";
import { Pencil, Trash2, ExternalLink, ListTree } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CardSurface } from "@/components/shared/AccentCard";
import type { MenuRow } from "@/lib/menu/types";

export type MenuCardProps = {
  workspaceId: string;
  teamId: string;
  menu: MenuRow;
  onEdit: (menu: MenuRow) => void;
  onDelete: (menu: MenuRow) => void;
};

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Publié",
  DRAFT: "Brouillon",
  ARCHIVED: "Archivé",
};

export function MenuCard({
  workspaceId,
  teamId,
  menu,
  onEdit,
  onDelete,
}: MenuCardProps) {
  return (
    <CardSurface tone="violet" className="flex h-full flex-col gap-3 p-4">
      <div>
        <div className="flex items-start justify-between gap-2">
          <span className="truncate font-medium">{menu.name}</span>
          <Badge
            variant={
              menu.status === "ACTIVE"
                ? "default"
                : menu.status === "ARCHIVED"
                  ? "secondary"
                  : "outline"
            }
            className="shrink-0"
          >
            {STATUS_LABEL[menu.status] ?? menu.status}
          </Badge>
        </div>
        {menu.description && (
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
            {menu.description}
          </p>
        )}
      </div>

      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <ListTree className="h-3 w-3" />
        <span>
          {menu.sectionCount} catégorie{menu.sectionCount > 1 ? "s" : ""}
        </span>
      </div>

      <div className="mt-auto flex items-center justify-end gap-1">
        <Link
          href={`/business/workspaces/${workspaceId}/teams/${teamId}/menus/${menu.id}`}
          aria-label={`Voir ${menu.name}`}
          className="inline-flex h-11 w-11 items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ExternalLink className="h-4 w-4" />
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-11 w-11"
          onClick={() => onEdit(menu)}
          aria-label={`Modifier ${menu.name}`}
        >
          <Pencil className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-11 w-11 text-destructive"
          onClick={() => onDelete(menu)}
          aria-label={`Supprimer ${menu.name}`}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </CardSurface>
  );
}