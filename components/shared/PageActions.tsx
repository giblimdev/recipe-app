/*
path :           components/shared/PageActions.tsx
tag :            ["ui", "shared", "actions", "layout"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Conteneur d'actions de page. Colonne sur mobile (empilé),
                 ligne sur sm+. Les boutons enfants respectent 44×44 px
                 (convention appliquée par les boutons consommés via shadcn).

flow :           (children) → div flex responsive.

ecosystem :      SharedUI = [ ... tableau complet ]
relatedFiles :   ["@/components/shared/BusinessPageHeader.tsx"]
imports :        ["react"]
exports :        ["PageActions", "PageActionsProps"]
useBy :          ["@/components/shared/BusinessPageHeader.tsx", "@/app/[feature]/page.tsx"]

userStories :    ["*en tant qu'utilisateur je veux un groupe d'actions adaptatif mobile/desktop"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import * as React from "react";

export type PageActionsProps = {
  children: React.ReactNode;
  className?: string;
};

export function PageActions({ children, className }: PageActionsProps) {
  return (
    <div
      className={`flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2 ${
        className ?? ""
      }`}
    >
      {children}
    </div>
  );
}