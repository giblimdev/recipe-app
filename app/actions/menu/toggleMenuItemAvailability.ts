/*
path :           app/actions/menu/toggleMenuItemAvailability.ts
tag :            ["menu", "item", "action", "toggle", "availability",
                  "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Bascule isAvailable d'un MenuItem (rupture ↔ dispo).
flow:            "use server" → zod id → findUnique isAvailable →
                 prisma.menuItem.update { isAvailable: !current } →
                 revalidatePath (/menu).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["toggleMenuItemAvailability"]
useBy:           ["@/components/menu/MenuItemCard.tsx"]

userStories:     ["*en tant que je veux marquer un plat en rupture"]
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

export type ToggleMenuItemAvailabilityResult =
  | { ok: true; isAvailable: boolean }
  | { ok: false; error: string };

export async function toggleMenuItemAvailability(
  raw: unknown,
): Promise<ToggleMenuItemAvailabilityResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Identifiant invalide" };

  try {
    const current = await prisma.menuItem.findUnique({
      where: { id: parsed.data.id },
      select: { isAvailable: true },
    });
    if (!current) return { ok: false, error: "Plat introuvable" };

    const item = await prisma.menuItem.update({
      where: { id: parsed.data.id },
      data: { isAvailable: !current.isAvailable },
      select: {
        isAvailable: true,
        workspace: { select: { slug: true } },
        team: { select: { slug: true } },
      },
    });
    revalidatePath(
      `/business/workspace/${item.workspace.slug}/teams/${item.team.slug}/menu`,
    );
    return { ok: true, isAvailable: item.isAvailable };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Bascule impossible",
    };
  }
}