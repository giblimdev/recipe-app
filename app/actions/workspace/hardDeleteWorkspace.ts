/*
path :           app/actions/workspace/hardDeleteWorkspace.ts
tag :            ["workspace", "action", "hard-delete", "crud", "tenant"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Suppression définitive d'un Workspace archivé.
                 Refuse si status != ARCHIVED (sécurité).
flow:            "use server" → zod id → findUnique status → delete →
                 revalidatePath.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/db"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["hardDeleteWorkspace"]
useBy:           ["@/components/workspace/HardDeleteWorkspaceButton.tsx"]

userStories:     ["*en tant que je veux supprimer définitivement un workspace"]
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

export type HardDeleteWorkspaceResult =
  | { ok: true }
  | { ok: false; error: string };

export async function hardDeleteWorkspace(
  raw: unknown,
): Promise<HardDeleteWorkspaceResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Identifiant invalide" };

  try {
    const found = await prisma.workspace.findUnique({
      where: { id: parsed.data.id },
      select: { status: true },
    });
    if (!found) return { ok: false, error: "Workspace introuvable" };
    if (found.status !== "ARCHIVED") {
      return {
        ok: false,
        error: "Le workspace doit être archivé avant suppression définitive",
      };
    }

    await prisma.workspace.delete({ where: { id: parsed.data.id } });
    revalidatePath("/business/workspace/trash");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Suppression impossible",
    };
  }
}