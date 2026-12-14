/*
path :           app/actions/menu/createMenu.ts
tag :            ["menu", "action", "create", "crud", "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de création d'un Menu rattaché à un Team.
flow:            "use server" → createMenuSchema → prisma.menu.create →
                 revalidatePath (/menu).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/validations/menu", "@/lib/db"]
imports:         ["server-only", "@/lib/validations/menu", "@/lib/db",
                  "next/cache"]
exports:         ["createMenu"]
useBy:           ["@/components/menu/MenuForm.tsx"]

userStories:     ["*en tant que je veux créer une carte pour un restaurant"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { createMenuSchema } from "@/lib/validations/menu";
import { prisma } from "@/lib/db";

export type CreateMenuResult =
  | { ok: true; data: { id: string } }
  | { ok: false; error: string };

export async function createMenu(raw: unknown): Promise<CreateMenuResult> {
  const parsed = createMenuSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Entrée invalide" };
  }

  try {
    const created = await prisma.menu.create({
      data: parsed.data,
      select: {
        id: true,
        workspace: { select: { slug: true } },
        team: { select: { slug: true } },
      },
    });
    revalidatePath(
      `/business/workspace/${created.workspace.slug}/teams/${created.team.slug}/menu`,
    );
    return { ok: true, data: { id: created.id } };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Création impossible",
    };
  }
}