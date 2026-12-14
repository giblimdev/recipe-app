/*
path :           app/actions/menu/updateMenu.ts
tag :            ["menu", "action", "update", "crud", "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de mise à jour d'un Menu.
flow:            "use server" → updateMenuSchema → prisma.menu.update →
                 revalidatePath (/menu).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/validations/menu", "@/lib/db"]
imports:         ["server-only", "@/lib/validations/menu", "@/lib/db",
                  "next/cache"]
exports:         ["updateMenu"]
useBy:           ["@/components/menu/MenuForm.tsx"]

userStories:     ["*en tant que je veux modifier une carte"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { updateMenuSchema } from "@/lib/validations/menu";
import { prisma } from "@/lib/db";

export type UpdateMenuResult = { ok: true } | { ok: false; error: string };

export async function updateMenu(raw: unknown): Promise<UpdateMenuResult> {
  const parsed = updateMenuSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Entrée invalide" };
  }

  const { id, ...data } = parsed.data;

  try {
    const updated = await prisma.menu.update({
      where: { id },
      data,
      select: {
        workspace: { select: { slug: true } },
        team: { select: { slug: true } },
      },
    });
    revalidatePath(
      `/business/workspace/${updated.workspace.slug}/teams/${updated.team.slug}/menu`,
    );
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Mise à jour impossible",
    };
  }
}