/*
path :           app/actions/menu/reorderMenuItems.ts
tag :            ["menu", "item", "action", "reorder", "crud",
                  "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Réordonne les MenuItem d'une section (drag & drop).
                 Met à jour displayOrder dans une transaction.
flow:            "use server" → zod { ids: string[] } →
                 prisma.$transaction(update each displayOrder) →
                 revalidatePath (/menu).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["reorderMenuItems"]
useBy:           ["@/components/menu/MenuSectionCard.tsx"]

userStories:     ["*en tant que je veux réordonner les plats d'une section"]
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

const schema = z.object({
  ids: z.array(z.string().cuid()).min(1),
});

export type ReorderMenuItemsResult = { ok: true } | { ok: false; error: string };

export async function reorderMenuItems(
  raw: unknown,
): Promise<ReorderMenuItemsResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Entrée invalide" };

  try {
    const first = await prisma.menuItem.findUnique({
      where: { id: parsed.data.ids[0] },
      select: {
        workspace: { select: { slug: true } },
        team: { select: { slug: true } },
      },
    });
    if (!first) return { ok: false, error: "Plat introuvable" };

    await prisma.$transaction(
      parsed.data.ids.map((id, index) =>
        prisma.menuItem.update({
          where: { id },
          data: { displayOrder: index },
        }),
      ),
    );

    revalidatePath(
      `/business/workspace/${first.workspace.slug}/teams/${first.team.slug}/menu`,
    );
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Réordonnancement impossible",
    };
  }
}