/*
path :           app/actions/menu/softDeleteMenuItem.ts
tag :            ["menu", "item", "action", "soft-delete", "crud",
                  "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Soft delete d'un MenuItem : isAvailable → false.
                 MenuItem n'a pas de `status` ni `deletedAt` dans le
                 schéma → on utilise isAvailable comme flag d'archivage.
flow:            "use server" → zod id → prisma.menuItem.update
                 { isAvailable: false } → revalidatePath (/menu).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["softDeleteMenuItem"]
useBy:           ["@/components/menu/MenuItemCard.tsx"]

userStories:     ["*en tant que je veux retirer un plat de la carte"]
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

export type SoftDeleteMenuItemResult =
  | { ok: true }
  | { ok: false; error: string };

export async function softDeleteMenuItem(
  raw: unknown,
): Promise<SoftDeleteMenuItemResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Identifiant invalide" };

  try {
    const item = await prisma.menuItem.update({
      where: { id: parsed.data.id },
      data: { isAvailable: false },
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
      error: error instanceof Error ? error.message : "Archivage impossible",
    };
  }
}