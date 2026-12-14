/*
path :           components/workspace/RestoreWorkspaceButton.tsx
tag :            ["workspace", "component", "restore", "ui", "tenant"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton client de restauration (status → ACTIVE).
flow:            onClick → restoreWorkspace({ id }) → toast.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/app/actions/workspace/restoreWorkspace.ts"]
imports:         ["react", "@/components/ui/button",
                  "@/app/actions/workspace/restoreWorkspace", "sonner"]
exports:         ["RestoreWorkspaceButton", "RestoreWorkspaceButtonProps"]
useBy:           ["@/app/(app)/business/workspace/trash/page.tsx"]

userStories:     ["*en tant que je veux restaurer un workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { restoreWorkspace } from "@/app/actions/workspace/restoreWorkspace";
import { toast } from "sonner";

export type RestoreWorkspaceButtonProps = { id: string };

export function RestoreWorkspaceButton({ id }: RestoreWorkspaceButtonProps) {
  const [pending, startTransition] = React.useTransition();

  const handleClick = () => {
    startTransition(async () => {
      const result = await restoreWorkspace({ id });
      if (result.ok) toast.success("Workspace restauré");
      else toast.error(result.error);
    });
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={handleClick}
    >
      {pending ? "…" : "Restaurer"}
    </Button>
  );
}