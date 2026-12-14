/*
path :           components/scrum/items/ProjectItem.tsx
tag :            ["scrum", "project", "item", "presentation", "generic",
                  "colors"]
projectId:       <UltimateBaseApp>
type:            component
generic:         true

role:            Présentation d'un projet Scrum (nom + key + statut +
                 progression). Utilisé comme `renderItem` de
                 ScrumSortableView sur la page /scrum/projects. Reçoit
                 directement un ScrumListItem (forme renvoyée par
                 listScrumProjects), avec fallbacks visuels si certains
                 champs sont absents. Depuis cette version : pastilles de
                 couleur par statut et par compteur, cohérentes avec
                 ProjectSummaryCard.

flow:            ProjectItem({ item }) → nom + key + status coloré +
                 progress + counts colorés + lien vers
                 /scrum/projects/{item.id}.

ecosystem:       Scrum = [
                   "@/components/scrum/items/ProjectItem.tsx",
                   "@/components/scrum/ScrumSortableView.tsx",
                   "@/app/(app)/scrum/projects/projects-view.tsx",
                 ]
relatedFiles:    ["@/lib/scrum/queries.ts",
                  "@/lib/scrum/types.ts"]
imports:         ["next/link", "@/lib/scrum/queries",
                  "@/components/ui/badge", "@/components/ui/button",
                  "@/lib/utils"]
exports:         ["ProjectItem", "ProjectItemProps"]
useBy:           ["@/app/(app)/scrum/projects/projects-view.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir les infos d'un projet",
                  "*en tant qu'utilisateur je veux une liste cohérente avec la page hub colorée"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/

import Link from "next/link";
import type { ScrumListItem } from "@/lib/scrum/queries";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ProjectItemProps = {
  item: ScrumListItem;
};

function statusClasses(status: string): string {
  switch (status) {
    case "ACTIVE":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
    case "PLANNING":
      return "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300";
    case "ON_HOLD":
      return "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300";
    case "COMPLETED":
      return "border-emerald-600/30 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300";
    case "CANCELLED":
      return "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300";
    case "ARCHIVED":
      return "border-zinc-400/30 bg-zinc-400/10 text-zinc-700 dark:text-zinc-300";
    default:
      return "border-border bg-muted/40 text-muted-foreground";
  }
}

export function ProjectItem({ item }: ProjectItemProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm font-medium">{item.name}</span>
        <span className="font-mono text-[11px] text-muted-foreground">
          {item.key} · {item.methodology}
        </span>
        {item.description ? (
          <span className="line-clamp-2 text-xs text-muted-foreground">
            {item.description}
          </span>
        ) : null}
        <div className="flex flex-wrap gap-1.5 pt-1">
          <Badge variant="outline" className={statusClasses(item.status)}>
            {item.status}
          </Badge>
          <Badge
            variant="outline"
            className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          >
            {item.progressPercent}%
          </Badge>
          <Badge
            variant="outline"
            className="border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300"
          >
            {item.counts.epics} epics
          </Badge>
          <Badge
            variant="outline"
            className="border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          >
            {item.counts.userStories} US
          </Badge>
          <Badge
            variant="outline"
            className="border-cyan-500/20 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300"
          >
            {item.counts.tasks} tasks
          </Badge>
        </div>
      </div>
      <Link
        href={`/scrum/projects/${item.id}`}
        className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
      >
        Ouvrir
      </Link>
    </div>
  );
}