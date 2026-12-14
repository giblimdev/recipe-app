/*
path :           components/scrum/items/PersonaItem.tsx
tag :            ["scrum", "persona", "item", "presentation", "generic"]
projectId:       <UltimateBaseApp>
type:            component
generic:         true

role:            Présentation d'un Persona (nom — rôle + objectifs +
                 frustrations). Utilisé comme `renderItem` de
                 ScrumSortableView.

flow:            PersonaItem({ persona }) → nom — rôle + goals + frustrations.

ecosystem:       Scrum = [
                   "@/components/scrum/items/PersonaItem.tsx",
                   "@/components/scrum/ScrumSortableView.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/personas/page.tsx",
                 ]
relatedFiles:    ["@/lib/scrum/types.ts"]
imports:         ["@/lib/scrum/types"]
exports:         ["PersonaItem", "PersonaItemProps"]
useBy:           ["@/app/(app)/scrum/projects/[projectId]/personas/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir les infos d'un persona"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import type { Persona } from "@/lib/scrum/types";

export type PersonaItemProps = { persona: Persona };

export function PersonaItem({ persona }: PersonaItemProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-sm font-medium">
        {persona.name} — {persona.role}
      </span>
      {persona.goals ? (
        <span className="text-xs text-muted-foreground">
          Objectifs : {persona.goals}
        </span>
      ) : null}
      {persona.frustrations ? (
        <span className="text-xs text-muted-foreground">
          Frustrations : {persona.frustrations}
        </span>
      ) : null}
    </div>
  );
}