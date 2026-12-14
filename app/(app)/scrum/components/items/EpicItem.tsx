/*
path :           components/scrum/items/EpicItem.tsx
tag :            ["scrum", "epic", "item", "presentation", "generic"]
projectId:       <UltimateBaseApp>
type:            component
generic:         true

role:            Présentation d'un Epic (titre + description + priorité +
                 statut). Utilisé comme `renderItem` de ScrumSortableView.

flow:            EpicItem({ epic }) → titre + description + priority · status.

ecosystem:       Scrum = [
                   "@/components/scrum/items/EpicItem.tsx",
                   "@/components/scrum/ScrumSortableView.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/epics/page.tsx",
                 ]
relatedFiles:    ["@/lib/scrum/types.ts"]
imports:         ["@/lib/scrum/types"]
exports:         ["EpicItem", "EpicItemProps"]
useBy:           ["@/app/(app)/scrum/projects/[projectId]/epics/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir les infos d'un epic"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import type { Epic } from "@/lib/scrum/types";

export type EpicItemProps = { epic: Epic };

export function EpicItem({ epic }: EpicItemProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-sm font-medium">{epic.title}</span>
      {epic.description ? (
        <span className="text-xs text-muted-foreground">{epic.description}</span>
      ) : null}
      <span className="text-[11px] text-muted-foreground">
        {epic.priority} · {epic.status}
      </span>
    </div>
  );
}