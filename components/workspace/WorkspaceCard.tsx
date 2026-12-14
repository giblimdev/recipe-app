/*
path :           components/workspace/WorkspaceCard.tsx
tag :            ["workspace", "component", "card", "ui", "tenant", "colors"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Carte d'affichage d'un Workspace. Présentation pure.
                 NOUVEAU : palette de 8 couleurs cyclique déterministe
                 (hash de l'id) — bordure gauche épaisse colorée + fond
                 léger. Le badge de statut est aussi coloré selon le
                 statut (ACTIVE/INACTIVE/ARCHIVED). La couleur ne change
                 jamais pour un même workspace (hash stable).
flow:            WorkspaceCard(props) → color = colorForWorkspace(id) →
                 Card (border-l-4 + bg-.../5) → nom, slug, description,
                 statut (badge coloré), slot actions, lien vers détail.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/components/ui/card", "@/components/ui/badge"]
imports:         ["react", "next/link", "@/components/ui/card",
                  "@/components/ui/badge", "@/lib/utils"]
exports:         ["WorkspaceCard", "WorkspaceCardProps"]
useBy:           ["@/app/(app)/business/workspace/page.tsx",
                  "@/app/(app)/business/workspace/trash/page.tsx"]

userStories:     ["*en tant que je veux voir une carte de workspace",
                  "*en tant qu'utilisateur je veux distinguer visuellement chaque workspace par sa couleur"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// ── Palette cyclique (8 couleurs) ──
const PALETTE = [
  {
    border: "border-l-blue-500",
    bg: "bg-blue-500/[0.04]",
    badge: "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  },
  {
    border: "border-l-violet-500",
    bg: "bg-violet-500/[0.04]",
    badge:
      "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  },
  {
    border: "border-l-amber-500",
    bg: "bg-amber-500/[0.04]",
    badge:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  {
    border: "border-l-emerald-500",
    bg: "bg-emerald-500/[0.04]",
    badge:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  {
    border: "border-l-cyan-500",
    bg: "bg-cyan-500/[0.04]",
    badge:
      "border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  },
  {
    border: "border-l-rose-500",
    bg: "bg-rose-500/[0.04]",
    badge:
      "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
  {
    border: "border-l-orange-500",
    bg: "bg-orange-500/[0.04]",
    badge:
      "border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-300",
  },
  {
    border: "border-l-zinc-500",
    bg: "bg-zinc-500/[0.04]",
    badge:
      "border-zinc-500/30 bg-zinc-500/10 text-zinc-700 dark:text-zinc-300",
  },
] as const;

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function colorForWorkspace(id: string) {
  return PALETTE[hashString(id) % PALETTE.length];
}

// Badge de statut : coloré (vert = actif, ambre = inactif, gris = archivé)
const STATUS_BADGE: Record<string, string> = {
  ACTIVE:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  INACTIVE:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  ARCHIVED:
    "border-zinc-400/30 bg-zinc-400/10 text-zinc-700 dark:text-zinc-300",
};

type WorkspaceCardProps = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: string;
  actions?: React.ReactNode;
};

export function WorkspaceCard({
  id,
  name,
  slug,
  description,
  status,
  actions,
}: WorkspaceCardProps) {
  const color = colorForWorkspace(id);
  const statusClass = STATUS_BADGE[status] ?? STATUS_BADGE.ARCHIVED;

  return (
    <Card
      className={cn(
        "flex flex-col border-l-4 transition-all hover:-translate-y-0.5 hover:shadow-md",
        color.border,
        color.bg,
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-tight">
            <Link
              href={`/business/workspace/${slug}`}
              className="hover:underline"
            >
              {name}
            </Link>
          </CardTitle>
          <Badge
            variant="outline"
            className={cn("shrink-0 text-[10px] uppercase", statusClass)}
          >
            {status}
          </Badge>
        </div>
        <CardDescription className="line-clamp-2 text-sm">
          {description || "Aucune description"}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1 pt-0">
        <p className="text-xs text-muted-foreground">/{slug}</p>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center gap-2 pt-0">
        <Link
          href={`/business/workspace/${slug}`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Ouvrir
        </Link>
        <Link
          href={`/business/workspace/${slug}/edit`}
          className={buttonVariants({ size: "sm" })}
        >
          Éditer
        </Link>
        {actions}
      </CardFooter>
    </Card>
  );
}