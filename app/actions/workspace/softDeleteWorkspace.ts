/*
path :           app/actions/workspace/softDeleteWorkspace.ts
tag :            ["workspace", "action", "soft-delete", "crud", "tenant"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Soft delete : passe status à ARCHIVED.
                 Workspace n'a pas de deletedAt → on utilise status.
flow:            "use server" → zod id → prisma.workspace.update
                 { status: "ARCHIVED" } → revalidatePath.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/db"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["softDeleteWorkspace"]
useBy:           ["@/components/workspace/DeleteWorkspaceButton.tsx"]

userStories:     ["*en tant que je veux archiver un workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import "server-only";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";

const schema = z.object({ id: z.string().cuid() });

export type SoftDeleteWorkspaceResult =
  | { ok: true }
  | { ok: false; error: string };

export async function softDeleteWorkspace(
  raw: unknown,
): Promise<SoftDeleteWorkspaceResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Identifiant invalide" };

  try {
    await prisma.workspace.update({
      where: { id: parsed.data.id },
      data: { status: "ARCHIVED" },
    });
    revalidatePath("/business/workspace");
    revalidatePath("/business/workspace/trash");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Archivage impossible",
    };
  }
}