/*
path :           components/scrum/items/FeatureItem.tsx
tag :            ["scrum", "feature", "item", "presentation", "generic"]
projectId:       <UltimateBaseApp>
type:            component
generic:         true

role:            Présentation d'une Feature (nom + description). Utilisé
                 comme `renderItem` de ScrumSortableView. Composant pur,
                 sans état, sans "use client" (hérite du client parent).

flow:            FeatureItem({ feature }) → <div> nom + description.

ecosystem:       Scrum = [
                   "@/components/scrum/items/FeatureItem.tsx",
                   "@/components/scrum/ScrumSortableView.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/features/page.tsx",
                 ]
relatedFiles:    ["@/lib/scrum/types.ts"]
imports:         ["@/lib/scrum/types"]
exports:         ["FeatureItem", "FeatureItemProps"]
useBy:           ["@/app/(app)/scrum/projects/[projectId]/features/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir le nom et la description d'une feature"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import type { Feature } from "@/lib/scrum/types";

export type FeatureItemProps = { feature: Feature };

export function FeatureItem({ feature }: FeatureItemProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-sm font-medium">{feature.name}</span>
      {feature.description ? (
        <span className="text-xs text-muted-foreground">
          {feature.description}
        </span>
      ) : null}
    </div>
  );
}