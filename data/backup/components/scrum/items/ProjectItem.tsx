/*
path :           components/scrum/items/ProjectItem.tsx
tag :            ["scrum", "project", "item", "presentation", "generic"]
projectId:       <UltimateBaseApp>
type:            component
generic:         true

role:            Présentation d'un projet Scrum (nom + key + statut +
                 progression). Utilisé comme `renderItem` de
                 ScrumSortableView sur la page /scrum/projects. Le rendu
                 reçoit un objet ScrumRow = { id, project } où project
                 est le Project de l'arbre.

flow:            ProjectItem({ scrumId, project }) → nom + key + status +
                 progress + lien vers /scrum/projects/{scrumId}.

ecosystem:       Scrum = [
                   "@/components/scrum/items/ProjectItem.tsx",
                   "@/components/scrum/ScrumSortableView.tsx",
                   "@/app/(app)/scrum/projects/page.tsx",
                 ]
relatedFiles:    ["@/lib/scrum/types.ts"]
imports:         ["next/link", "@/lib/scrum/types",
                  "@/components/ui/badge", "@/components/ui/button"]
exports:         ["ProjectItem", "ProjectItemProps"]
useBy:           ["@/app/(app)/scrum/projects/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir les infos d'un projet"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import Link from "next/link";
import type { Project } from "@/lib/scrum/types";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ProjectItemProps = {
  scrumId: string;
  project: Project;
};

export function ProjectItem({ scrumId, project }: ProjectItemProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm font-medium">{project.name}</span>
        <span className="font-mono text-[11px] text-muted-foreground">
          {project.key}
        </span>
        <div className="flex flex-wrap gap-1.5 pt-1">
          <Badge variant="secondary">{project.status}</Badge>
          <Badge variant="outline">{project.progressPercent}%</Badge>
        </div>
      </div>
      <Link
        href={`/scrum/projects/${scrumId}`}
        className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
      >
        Ouvrir
      </Link>
    </div>
  );
}