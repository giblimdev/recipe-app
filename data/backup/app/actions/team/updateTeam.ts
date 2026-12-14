/*
path :           app/actions/team/updateTeam.ts
tag :            ["team", "action", "update", "crud", "workspace"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de mise à jour d'une Team.
flow:            "use server" → updateTeamSchema → prisma.team.update →
                 revalidatePath.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/validations/workspace", "@/lib/db"]
imports:         ["server-only", "@/lib/validations/workspace", "@/lib/db",
                  "next/cache"]
exports:         ["updateTeam"]
useBy:           ["@/components/workspace/TeamForm.tsx"]

userStories:     ["*en tant que je veux modifier une équipe"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { updateTeamSchema } from "@/lib/validations/workspace";
import { prisma } from "@/lib/db";

export type UpdateTeamResult = { ok: true } | { ok: false; error: string };

export async function updateTeam(raw: unknown): Promise<UpdateTeamResult> {
  const parsed = updateTeamSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Entrée invalide",
    };
  }

  const { id, ...data } = parsed.data;

  try {
    await prisma.team.update({ where: { id }, data });
    revalidatePath("/business/workspace");
    if (data.workspaceId) {
      revalidatePath(`/business/workspace/${data.workspaceId}/teams`);
    }
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Mise à jour impossible",
    };
  }
}