/*
path :           app/actions/team/hardDeleteTeam.ts
tag :            ["team", "action", "hard-delete", "crud", "workspace"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Suppression définitive d'une Team archivée.
                 Refuse si status != ARCHIVED (sécurité).
flow:            "use server" → zod id → findUnique status →
                 prisma.team.delete → revalidatePath (slug).
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/db"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["hardDeleteTeam"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/trash/page.tsx"]

userStories:     ["*en tant que je veux supprimer définitivement une équipe"]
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

export type HardDeleteTeamResult = { ok: true } | { ok: false; error: string };

export async function hardDeleteTeam(
  raw: unknown,
): Promise<HardDeleteTeamResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Identifiant invalide" };

  try {
    const found = await prisma.team.findUnique({
      where: { id: parsed.data.id },
      select: {
        status: true,
        workspaceId: true,
        workspace: { select: { slug: true } },
      },
    });
    if (!found) return { ok: false, error: "Équipe introuvable" };
    if (found.status !== "ARCHIVED") {
      return {
        ok: false,
        error: "L'équipe doit être archivée avant suppression définitive",
      };
    }

    await prisma.team.delete({ where: { id: parsed.data.id } });
    const slug = found.workspace.slug;
    revalidatePath(`/business/workspace/${slug}/teams`);
    revalidatePath(`/business/workspace/${slug}/teams/trash`);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Suppression impossible",
    };
  }
}