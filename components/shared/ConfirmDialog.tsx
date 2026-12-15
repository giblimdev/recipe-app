/*
path :           components/shared/ConfirmDialog.tsx
tag :            ["ui", "shared", "dialog", "confirmation", "a11y"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Dialogue de confirmation générique (Dialog shadcn). Gère
                 loading, variante destructive, fermeture par Esc, focus
                 trap natif de shadcn. Le pattern bottom-sheet mobile est
                 fourni par DialogContent via classes responsives si la
                 variante shadcn le permet ; sinon le wrapper reste centré.

flow :           open/onOpenChange + onConfirm (sync ou async).

ecosystem :      SharedUI = [ ... tableau complet ]
relatedFiles :   ["@/components/shared/DeleteDialog.tsx"]
imports :        ["react", "@/components/ui/dialog", "@/components/ui/button"]
exports :        ["ConfirmDialog", "ConfirmDialogProps"]
useBy :          ["@/components/shared/DeleteDialog.tsx", "@/components/workspace/DeleteWorkspaceDialog.tsx"]

userStories :    ["*en tant qu'utilisateur je veux confirmer les actions destructives avec un dialogue accessible"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";
// "use client" requis : gestion événements clavier + interaction Dialog.

import { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void | Promise<void>;
  children?: React.ReactNode;
};

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirmer",
  cancelLabel = "Annuler",
  destructive = false,
  loading = false,
  onConfirm,
  children,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onOpenChange(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, loading, onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={(v) => !loading && onOpenChange(v)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children}
        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
            className="h-11 w-full sm:w-auto"
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={destructive ? "destructive" : "default"}
            onClick={() => void onConfirm()}
            disabled={loading}
            aria-busy={loading}
            className="h-11 w-full sm:w-auto"
          >
            {loading ? "…" : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}