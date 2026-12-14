/*
path :           app/actions/workspace/restoreWorkspace.ts
tag :            ["workspace", "action", "restore", "crud", "tenant"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Restaure un Workspace archivé (status → ACTIVE).
flow:            "use server" → zod id → prisma.workspace.update
                 { status: "ACTIVE" } → revalidatePath.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/db"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["restoreWorkspace"]
useBy:           ["@/components/workspace/RestoreWorkspaceButton.tsx"]

userStories:     ["*en tant que je veux restaurer un workspace"]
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

export type RestoreWorkspaceResult =
  | { ok: true }
  | { ok: false; error: string };

export async function restoreWorkspace(
  raw: unknown,
): Promise<RestoreWorkspaceResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Identifiant invalide" };

  try {
    await prisma.workspace.update({
      where: { id: parsed.data.id },
      data: { status: "ACTIVE" },
    });
    revalidatePath("/business/workspace");
    revalidatePath("/business/workspace/trash");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Restauration impossible",
    };
  }
}