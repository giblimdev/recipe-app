/*
path :           app/actions/team/updateTeam.ts
tag :            ["team", "action", "update", "crud", "workspace", "image"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de mise à jour d'une Team.
                 `imageUrl` est optionnel et transmis tel quel à Prisma
                 (via `...data`) : URL http(s) ou data URL base64.
                 `workspaceId` est retiré du payload d'update : une team
                 ne change pas de workspace via ce formulaire.
flow:            "use server" → updateTeamSchema → prisma.team.update →
                 revalidatePath (liste + détail par slug) .
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/validations/workspace", "@/lib/db"]
imports:         ["server-only", "@/lib/validations/workspace", "@/lib/db",
                  "next/cache"]
exports:         ["updateTeam"]
useBy:           ["@/components/workspace/TeamForm.tsx"]

userStories:     ["*en tant que je veux modifier une équipe",
                  "*en tant que je veux changer l'image d'une équipe"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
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

  // On retire `id` (utilisé pour le where) et `workspaceId` (une team ne
  // change pas de workspace via ce formulaire).
  const { id, workspaceId: _workspaceId, ...data } = parsed.data;

  try {
    const updated = await prisma.team.update({
      where: { id },
      data,
      select: {
        slug: true,
        workspace: { select: { slug: true } },
      },
    });

    const wslug = updated.workspace.slug;
    revalidatePath(`/business/workspace/${wslug}/teams`);
    revalidatePath(`/business/workspace/${wslug}/teams/${updated.slug}`);
    revalidatePath(`/business/workspace/${wslug}/teams/${updated.slug}/edit`);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Mise à jour impossible",
    };
  }
}
