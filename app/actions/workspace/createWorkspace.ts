/*
path :           app/actions/workspace/createWorkspace.ts
tag :            ["workspace", "action", "create", "crud", "tenant"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de création d'un Workspace.
flow:            "use server" → createWorkspaceSchema → prisma.workspace.create
                 → revalidatePath.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/validations/workspace", "@/lib/db"]
imports:         ["server-only", "@/lib/validations/workspace", "@/lib/db",
                  "next/cache"]
exports:         ["createWorkspace"]
useBy:           ["@/components/workspace/WorkspaceForm.tsx"]

userStories:     ["*en tant que je veux créer un workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { createWorkspaceSchema } from "@/lib/validations/workspace";
import { prisma } from "@/lib/db";

export type CreateWorkspaceResult =
  | { ok: true; data: { id: string } }
  | { ok: false; error: string };

export async function createWorkspace(
  raw: unknown,
): Promise<CreateWorkspaceResult> {
  const parsed = createWorkspaceSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Entrée invalide",
    };
  }

  try {
    const created = await prisma.workspace.create({
      data: parsed.data,
      select: { id: true },
    });
    revalidatePath("/business/workspace");
    return { ok: true, data: created };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Création impossible",
    };
  }
}