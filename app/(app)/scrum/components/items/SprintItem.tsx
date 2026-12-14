/*
path :           components/scrum/items/SprintItem.tsx
tag :            ["scrum", "sprint", "item", "presentation", "generic"]
projectId:       <UltimateBaseApp>
type:            component
generic:         true

role:            Présentation d'un Sprint (nom + goal + dates + statut).
                 Utilisé comme `renderItem` de ScrumSortableView.

flow:            SprintItem({ sprint }) → nom + goal + startDate→endDate + status.

ecosystem:       Scrum = [
                   "@/components/scrum/items/SprintItem.tsx",
                   "@/components/scrum/ScrumSortableView.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/sprints/page.tsx",
                 ]
relatedFiles:    ["@/lib/scrum/types.ts"]
imports:         ["@/lib/scrum/types"]
exports:         ["SprintItem", "SprintItemProps"]
useBy:           ["@/app/(app)/scrum/projects/[projectId]/sprints/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir les infos d'un sprint"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import type { Sprint } from "@/lib/scrum/types";

export type SprintItemProps = { sprint: Sprint };

export function SprintItem({ sprint }: SprintItemProps) {
  const dates =
    sprint.startDate || sprint.endDate
      ? `${sprint.startDate ?? "?"} → ${sprint.endDate ?? "?"}`
      : null;
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-sm font-medium">{sprint.name}</span>
      {sprint.goal ? (
        <span className="text-xs text-muted-foreground">{sprint.goal}</span>
      ) : null}
      <span className="text-[11px] text-muted-foreground">
        {sprint.status}
        {dates ? ` · ${dates}` : ""}
      </span>
    </div>
  );
}