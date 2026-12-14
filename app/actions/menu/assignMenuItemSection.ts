/*
path :           app/actions/menu/assignMenuItemSection.ts
tag :            ["menu", "item", "action", "assign", "section", "dnd",
                  "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Assigne (ou réassigne) un MenuItem à une MenuSection via
                 drag & drop. Met à jour MenuItem.Section (string) avec le
                 name de la section cible. Si la section cible n'existe pas
                 pour ce team, l'action échoue.
flow:            "use server" → zod { id, teamId, sectionName } →
                 vérifie menuSection.findFirst({ teamId, name }) →
                 prisma.menuItem.update({ Section }) → revalidatePath
                 (/menu + /menu/categories).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["assignMenuItemSection", "AssignMenuItemSectionResult"]
useBy:           ["@/components/menu/MenuSectionDropZone.tsx"]

userStories:     ["*en tant que je veux assigner un plat à une catégorie par drag & drop"]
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
  id: z.string().cuid(),
  teamId: z.string().cuid(),
  sectionName: z.string().trim().max(120), // "" autorisé = non assigné
});

export type AssignMenuItemSectionResult =
  | { ok: true }
  | { ok: false; error: string };

export async function assignMenuItemSection(
  raw: unknown,
): Promise<AssignMenuItemSectionResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Entrée invalide" };
  }

  try {
    // Si une section est fournie, vérifie qu'elle existe pour ce team.
    if (parsed.data.sectionName) {
      const section = await prisma.menuSection.findFirst({
        where: {
          teamId: parsed.data.teamId,
          name: parsed.data.sectionName,
          status: { not: "ARCHIVED" },
        },
        select: { id: true },
      });
      if (!section) {
        return {
          ok: false,
          error: `La section « ${parsed.data.sectionName} » n'existe pas`,
        };
      }
    }

    const item = await prisma.menuItem.update({
      where: { id: parsed.data.id },
      data: { Section: parsed.data.sectionName },
      select: {
        workspace: { select: { slug: true } },
        team: { select: { slug: true } },
      },
    });

    const base = `/business/workspace/${item.workspace.slug}/teams/${item.team.slug}/menu`;
    revalidatePath(base);
    revalidatePath(`${base}/categories`);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Assignation impossible",
    };
  }
}