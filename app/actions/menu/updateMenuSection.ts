/*
path :           app/actions/menu/updateMenuSection.ts
tag :            ["menu", "section", "action", "update", "crud", "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de mise à jour d'une MenuSection.
                 Si le `name` change, réaffecte les MenuItem orphelins
                 (ceux dont Section = ancien nom) vers le nouveau nom.
flow:            "use server" → updateMenuSectionSchema → prisma.menuSection.update
                 → si name change, prisma.menuItem.updateMany → revalidatePath.
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/validations/menu", "@/lib/db"]
imports:         ["server-only", "@/lib/validations/menu", "@/lib/db",
                  "next/cache"]
exports:         ["updateMenuSection"]
useBy:           ["@/components/menu/MenuSectionForm.tsx"]

userStories:     ["*en tant que je veux renommer une section"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { updateMenuSectionSchema } from "@/lib/validations/menu";
import { prisma } from "@/lib/db";

export type UpdateMenuSectionResult = { ok: true } | { ok: false; error: string };

export async function updateMenuSection(
  raw: unknown,
): Promise<UpdateMenuSectionResult> {
  const parsed = updateMenuSectionSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Entrée invalide" };
  }

  const { id, ...data } = parsed.data;

  try {
    const existing = await prisma.menuSection.findUnique({
      where: { id },
      select: { name: true, teamId: true },
    });
    if (!existing) return { ok: false, error: "Section introuvable" };

    const updated = await prisma.$transaction(async (tx) => {
      const section = await tx.menuSection.update({
        where: { id },
        data,
        select: {
          name: true,
          teamId: true,
          workspace: { select: { slug: true } },
          team: { select: { slug: true } },
        },
      });

      // Si le nom a changé, réaffecte les items orphelins
      if (data.name && data.name !== existing.name) {
        await tx.menuItem.updateMany({
          where: { teamId: existing.teamId, Section: existing.name },
          data: { Section: data.name },
        });
      }

      return section;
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