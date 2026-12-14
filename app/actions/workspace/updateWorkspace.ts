/*
path :           app/actions/workspace/updateWorkspace.ts
tag :            ["workspace", "action", "update", "crud", "tenant"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de mise à jour d'un Workspace.
flow:            "use server" → updateWorkspaceSchema → prisma.workspace.update
                 → revalidatePath.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/validations/workspace", "@/lib/db"]
imports:         ["server-only", "@/lib/validations/workspace", "@/lib/db",
                  "next/cache"]
exports:         ["updateWorkspace"]
useBy:           ["@/components/workspace/WorkspaceForm.tsx"]

userStories:     ["*en tant que je veux modifier un workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { updateWorkspaceSchema } from "@/lib/validations/workspace";
import { prisma } from "@/lib/db";

export type UpdateWorkspaceResult =
  | { ok: true }
  | { ok: false; error: string };

export async function updateWorkspace(
  raw: unknown,
): Promise<UpdateWorkspaceResult> {
  const parsed = updateWorkspaceSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Entrée invalide",
    };
  }

  const { id, ...data } = parsed.data;

  try {
    await prisma.workspace.update({ where: { id }, data });
    revalidatePath("/business/workspace");
    revalidatePath(`/business/workspace/${id}`);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Mise à jour impossible",
    };
  }
}