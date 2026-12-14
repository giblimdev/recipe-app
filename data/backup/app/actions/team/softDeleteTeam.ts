/*
path :           app/actions/team/softDeleteTeam.ts
tag :            ["team", "action", "soft-delete", "crud", "workspace"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Soft delete d'une Team : status → ARCHIVED.
                 Team n'a pas de deletedAt → on utilise status.
flow:            "use server" → zod id → prisma.team.update
                 { status: "ARCHIVED" } → revalidatePath.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/db"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["softDeleteTeam"]
useBy:           ["@/app/(app)/business/workspace/[id]/teams/page.tsx"]

userStories:     ["*en tant que je veux archiver une équipe"]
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

export type SoftDeleteTeamResult = { ok: true } | { ok: false; error: string };

export async function softDeleteTeam(
  raw: unknown,
): Promise<SoftDeleteTeamResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Identifiant invalide" };

  try {
    const team = await prisma.team.update({
      where: { id: parsed.data.id },
      data: { status: "ARCHIVED" },
      select: { workspaceId: true },
    });
    revalidatePath(`/business/workspace/${team.workspaceId}/teams`);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Archivage impossible",
    };
  }
}