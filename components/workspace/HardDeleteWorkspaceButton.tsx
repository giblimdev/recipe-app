/*
path :           components/workspace/HardDeleteWorkspaceButton.tsx
tag :            ["workspace", "component", "hard-delete", "ui", "tenant"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton client de suppression définitive (corbeille uniquement).
flow:            onClick → hardDeleteWorkspace({ id }) → toast.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/app/actions/workspace/hardDeleteWorkspace.ts"]
imports:         ["react", "@/components/ui/button",
                  "@/app/actions/workspace/hardDeleteWorkspace", "sonner"]
exports:         ["HardDeleteWorkspaceButton",
                  "HardDeleteWorkspaceButtonProps"]
useBy:           ["@/app/(app)/business/workspace/trash/page.tsx"]

userStories:     ["*en tant que je veux supprimer définitivement un workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { hardDeleteWorkspace } from "@/app/actions/workspace/hardDeleteWorkspace";
import { toast } from "sonner";

export type HardDeleteWorkspaceButtonProps = { id: string };

export function HardDeleteWorkspaceButton({
  id,
}: HardDeleteWorkspaceButtonProps) {
  const [pending, startTransition] = React.useTransition();

  const handleClick = () => {
    startTransition(async () => {
      const result = await hardDeleteWorkspace({ id });
      if (result.ok) toast.success("Workspace supprimé définitivement");
      else toast.error(result.error);
    });
  };

  return (
    <Button
      type="button"
      variant="destructive"
      size="sm"
      disabled={pending}
      onClick={handleClick}
    >
      {pending ? "…" : "Supprimer"}
    </Button>
  );
}