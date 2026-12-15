/*
path :           components/shared/DeleteDialog.tsx
tag :            ["ui", "shared", "dialog", "delete", "confirmation"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Wrapper ConfirmDialog spécialisé suppression. Affiche le nom
                 et le type de la ressource, bloque la confirmation si
                 dependencyCount > 0 (message explicite), variante destructive.
                 Utilisé par tous les modules pour la suppression.

flow :           (props) → ConfirmDialog avec texte conditionnel.

ecosystem :      SharedUI = [ ... tableau complet ]
relatedFiles :   ["@/components/shared/ConfirmDialog.tsx"]
imports :        ["@/components/shared/ConfirmDialog"]
exports :        ["DeleteDialog", "DeleteDialogProps"]
useBy :          ["@/components/workspace/DeleteWorkspaceDialog.tsx", "@/components/ingredient/IngredientActions.tsx"]

userStories :    ["*en tant qu'utilisateur je veux une confirmation claire avant toute suppression",
                  "*en tant qu'utilisateur je veux être averti si la suppression est bloquée par des dépendances"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";
// "use client" requis : événements Dialog (via ConfirmDialog) + callback onClick.

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

export type DeleteDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resourceName: string;
  resourceType: string;
  dependencyCount?: number;
  dependencyLabel?: string;
  onConfirm: () => void | Promise<void>;
  loading?: boolean;
};

export function DeleteDialog({
  open,
  onOpenChange,
  resourceName,
  resourceType,
  dependencyCount = 0,
  dependencyLabel,
  onConfirm,
  loading = false,
}: DeleteDialogProps) {
  const blocked = dependencyCount > 0;
  const depLabel = dependencyLabel ?? "élément(s) rattaché(s)";

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={blocked ? "Suppression impossible" : `Supprimer ${resourceType} ?`}
      description={
        blocked
          ? `${resourceName} possède ${dependencyCount} ${depLabel}. Traitez ces dépendances avant de supprimer.`
          : `Supprimer « ${resourceName} » ? Cette action est définitive.`
      }
      confirmLabel={blocked ? "Fermer" : "Supprimer"}
      destructive={!blocked}
      loading={loading}
      onConfirm={blocked ? () => onOpenChange(false) : onConfirm}
    />
  );
}