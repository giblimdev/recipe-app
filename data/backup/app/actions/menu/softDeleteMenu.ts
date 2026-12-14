/*
path :           app/actions/menu/softDeleteMenu.ts
tag :            ["menu", "action", "soft-delete", "crud", "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Soft delete d'un Menu : status → ARCHIVED.
flow:            "use server" → zod id → prisma.menu.update
                 { status: "ARCHIVED" } → revalidatePath (/menu).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["softDeleteMenu"]
useBy:           ["@/components/menu/MenuSectionCard.tsx"]

userStories:     ["*en tant que je veux archiver une carte"]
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

export type SoftDeleteMenuResult = { ok: true } | { ok: false; error: string };

export async function softDeleteMenu(raw: unknown): Promise<SoftDeleteMenuResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Identifiant invalide" };

  try {
    const menu = await prisma.menu.update({
      where: { id: parsed.data.id },
      data: { status: "ARCHIVED" },
      select: {
        workspace: { select: { slug: true } },
        team: { select: { slug: true } },
      },
    });
    revalidatePath(
      `/business/workspace/${menu.workspace.slug}/teams/${menu.team.slug}/menu`,
    );
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Archivage impossible",
    };
  }
}