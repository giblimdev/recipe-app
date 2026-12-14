/*
path :           app/actions/menu/softDeleteMenuSection.ts
tag :            ["menu", "section", "action", "soft-delete", "crud",
                  "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Soft delete d'une MenuSection : status → ARCHIVED.
                 Les MenuItem qui pointent vers ce `Section` sont rendus
                 indisponibles (isAvailable → false) pour ne pas rester
                 orphelins dans l'UI.
flow:            "use server" → zod id → prisma.$transaction(
                 menuSection.update status ARCHIVED +
                 menuItem.updateMany isAvailable false) → revalidatePath.
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["softDeleteMenuSection"]
useBy:           ["@/components/menu/MenuSectionCard.tsx"]

userStories:     ["*en tant que je veux archiver une section"]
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

export type SoftDeleteMenuSectionResult =
  | { ok: true }
  | { ok: false; error: string };

export async function softDeleteMenuSection(
  raw: unknown,
): Promise<SoftDeleteMenuSectionResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Identifiant invalide" };

  try {
    const result = await prisma.$transaction(async (tx) => {
      const section = await tx.menuSection.update({
        where: { id: parsed.data.id },
        data: { status: "ARCHIVED" },
        select: {
          name: true,
          teamId: true,
          workspace: { select: { slug: true } },
          team: { select: { slug: true } },
        },
      });

      await tx.menuItem.updateMany({
        where: { teamId: section.teamId, Section: section.name },
        data: { isAvailable: false },
      });

      return section;
    });

    revalidatePath(
      `/business/workspace/${result.workspace.slug}/teams/${result.team.slug}/menu`,
    );
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Archivage impossible",
    };
  }
}