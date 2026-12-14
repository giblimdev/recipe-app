/*
path :           app/actions/menu/hardDeleteMenuItem.ts
tag :            ["menu", "item", "action", "hard-delete", "crud",
                  "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Suppression DÉFINITIVE d'un MenuItem.
                 Contrairement à softDeleteMenuItem (isAvailable: false),
                 cette action fait un prisma.menuItem.delete → la ligne
                 disparaît réellement de la base.
flow:            "use server" → zod id → prisma.menuItem.delete →
                 revalidatePath (/menu).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["hardDeleteMenuItem"]
useBy:           ["@/components/menu/MenuItemCard.tsx"]

userStories:     ["*en tant que je veux supprimer définitivement un plat"]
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

export type HardDeleteMenuItemResult =
  | { ok: true }
  | { ok: false; error: string };

export async function hardDeleteMenuItem(
  raw: unknown,
): Promise<HardDeleteMenuItemResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Identifiant invalide" };

  try {
    const item = await prisma.menuItem.delete({
      where: { id: parsed.data.id },
      select: {
        workspace: { select: { slug: true } },
        team: { select: { slug: true } },
      },
    });
    revalidatePath(
      `/business/workspace/${item.workspace.slug}/teams/${item.team.slug}/menu`,
    );
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Suppression impossible",
    };
  }
}