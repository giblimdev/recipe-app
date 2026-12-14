/*
path :           app/actions/team/restoreTeam.ts
tag :            ["team", "action", "restore", "crud", "workspace"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Restaure une Team archivée (status → ACTIVE).
flow:            "use server" → zod id → prisma.team.update
                 { status: "ACTIVE" } → revalidatePath (slug).
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/db"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["restoreTeam"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/trash/page.tsx"]

userStories:     ["*en tant que je veux restaurer une équipe"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
"use server";

import "server-only";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";

const schema = z.object({ id: z.string().cuid() });

export type RestoreTeamResult = { ok: true } | { ok: false; error: string };

export async function restoreTeam(raw: unknown): Promise<RestoreTeamResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Identifiant invalide" };

  try {
    const team = await prisma.team.update({
      where: { id: parsed.data.id },
      data: { status: "ACTIVE" },
      select: {
        workspaceId: true,
        workspace: { select: { slug: true } },
      },
    });
    const slug = team.workspace.slug;
    revalidatePath(`/business/workspace/${slug}/teams`);
    revalidatePath(`/business/workspace/${slug}/teams/trash`);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Restauration impossible",
    };
  }
}