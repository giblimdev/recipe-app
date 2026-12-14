/*
path :           app/actions/team/createTeam.ts
tag :            ["team", "action", "create", "crud", "workspace"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de création d'une Team rattachée à un Workspace.
flow:            "use server" → createTeamSchema → prisma.team.create →
                 revalidatePath.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/validations/workspace", "@/lib/db"]
imports:         ["server-only", "@/lib/validations/workspace", "@/lib/db",
                  "next/cache"]
exports:         ["createTeam"]
useBy:           ["@/components/workspace/TeamForm.tsx"]

userStories:     ["*en tant que je veux créer une équipe"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { createTeamSchema } from "@/lib/validations/workspace";
import { prisma } from "@/lib/db";

export type CreateTeamResult =
  | { ok: true; data: { id: string } }
  | { ok: false; error: string };

export async function createTeam(raw: unknown): Promise<CreateTeamResult> {
  const parsed = createTeamSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Entrée invalide",
    };
  }

  try {
    const created = await prisma.team.create({
      data: parsed.data,
      select: { id: true },
    });
    revalidatePath(`/business/workspace/${parsed.data.workspaceId}/teams`);
    return { ok: true, data: created };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Création impossible",
    };
  }
}