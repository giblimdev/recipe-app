/*
path :           app/actions/team/softDeleteTeam.ts
tag :            ["team", "action", "soft-delete", "crud", "workspace"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Soft delete d'une Team : status → ARCHIVED.
                 Team n'a pas de deletedAt → on utilise status.
flow:            "use server" → zod id → prisma.team.update
                 { status: "ARCHIVED" } → revalidatePath (slug).
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/db"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["softDeleteTeam"]
useBy:           ["@/components/workspace/TeamCard.tsx"]

userStories:     ["*en tant que je veux archiver une équipe"]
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
      error: error instanceof Error ? error.message : "Archivage impossible",
    };
  }
}