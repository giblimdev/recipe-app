/*
path :           app/actions/menu/createMenuSection.ts
tag :            ["menu", "section", "action", "create", "crud", "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de création d'une MenuSection (Entrées,
                 Plats…) rattachée à un Menu.
flow:            "use server" → createMenuSectionSchema → prisma.menuSection.create
                 → revalidatePath (/menu).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/validations/menu", "@/lib/db"]
imports:         ["server-only", "@/lib/validations/menu", "@/lib/db",
                  "next/cache"]
exports:         ["createMenuSection"]
useBy:           ["@/components/menu/MenuSectionForm.tsx"]

userStories:     ["*en tant que je veux ajouter une section à la carte"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { createMenuSectionSchema } from "@/lib/validations/menu";
import { prisma } from "@/lib/db";

export type CreateMenuSectionResult =
  | { ok: true; data: { id: string } }
  | { ok: false; error: string };

export async function createMenuSection(
  raw: unknown,
): Promise<CreateMenuSectionResult> {
  const parsed = createMenuSectionSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Entrée invalide" };
  }

  try {
    const created = await prisma.menuSection.create({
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