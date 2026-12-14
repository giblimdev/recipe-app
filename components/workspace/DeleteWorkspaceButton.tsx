/*
path :           components/workspace/DeleteWorkspaceButton.tsx
tag :            ["workspace", "component", "delete", "ui", "tenant"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton client de soft delete (status → ARCHIVED).
flow:            onClick → softDeleteWorkspace({ id }) → toast.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/app/actions/workspace/softDeleteWorkspace.ts"]
imports:         ["react", "@/components/ui/button",
                  "@/app/actions/workspace/softDeleteWorkspace", "sonner"]
exports:         ["DeleteWorkspaceButton", "DeleteWorkspaceButtonProps"]
useBy:           ["@/app/(app)/business/workspace/page.tsx"]

userStories:     ["*en tant que je veux archiver un workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { softDeleteWorkspace } from "@/app/actions/workspace/softDeleteWorkspace";
import { toast } from "sonner";

export type DeleteWorkspaceButtonProps = { id: string };

export function DeleteWorkspaceButton({ id }: DeleteWorkspaceButtonProps) {
  const [pending, startTransition] = React.useTransition();

  const handleClick = () => {
    startTransition(async () => {
      const result = await softDeleteWorkspace({ id });
      if (result.ok) toast.success("Workspace archivé");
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
      {pending ? "…" : "Archiver"}
    </Button>
  );
}