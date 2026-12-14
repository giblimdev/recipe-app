/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/empty-state.tsx
tag :            ["component", "recipe", "empty-state", "ux", "server"]
projectId:       <UltimateBaseApp>
type:            component
generic:         true

role:            État vide réutilisable (icône optionnelle, titre, description,
                 action). Server component : aucun hook, aucune dépendance
                 client. L'action est un ReactNode fourni par l'appelant (Link
                 ou Button) — c'est la page qui décide du comportement.

flow:            <EmptyState title="Aucune recette" description="..." action={
                   <Button render={<Link href="/new" />}>Créer</Button>
                 } /> → section centrée, prête mobile-first.

ecosystem:       Recipe = [ (même tableau que image-upload.tsx) ]
relatedFiles:    []
imports:         ["react",
                  "@/lib/utils"]
exports:         ["EmptyState",
                  "EmptyStateProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/page.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux comprendre quoi faire quand une liste est vide"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
};

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed bg-muted/30 px-6 py-12 text-center",
        className,
      )}
    >
      {icon && (
        <div
          aria-hidden="true"
          className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground"
        >
          {icon}
        </div>
      )}
      <div className="flex flex-col gap-1">
        <h3 className="text-base font-semibold">{title}</h3>
        {description && (
          <p className="max-w-sm text-sm text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action && <div className="flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}