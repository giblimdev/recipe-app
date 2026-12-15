/*
path :           components/shared/EmptyState.tsx
tag :            ["ui", "shared", "empty-state", "a11y"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           État vide explicatif avec icône, titre, description et slot
                 d'action (CTA). Hauteur minimale pour ne pas coller au header.
                 role="status" pour annonce lecteur d'écran.

flow :           (props) → div centré avec rôle status.

ecosystem :      SharedUI = [ ... tableau complet ]
relatedFiles :   ["@/components/shared/ErrorState.tsx", "@/components/shared/LoadingState.tsx"]
imports :        ["react"]
exports :        ["EmptyState", "EmptyStateProps"]
useBy :          ["@/app/superadmin/allergens/page.tsx", "@/app/business/workspaces/page.tsx"]

userStories :    ["*en tant qu'utilisateur je veux comprendre pourquoi une liste est vide et savoir quoi faire"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import * as React from "react";

export type EmptyStateProps = {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
};

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      role="status"
      className={`flex min-h-[240px] flex-col items-center justify-center gap-3 rounded-md border border-dashed p-8 text-center ${
        className ?? ""
      }`}
    >
      {icon && (
        <div className="text-muted-foreground" aria-hidden="true">
          {icon}
        </div>
      )}
      <h3 className="text-base font-medium">{title}</h3>
      {description && (
        <p className="max-w-md text-sm text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}