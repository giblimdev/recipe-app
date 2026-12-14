/*
path :           app/actions/menu/updateMenuItem.ts
tag :            ["menu", "item", "action", "update", "crud", "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de mise à jour d'un MenuItem.
                 Si `Section` est fournie et non vide, vérifie qu'elle
                 correspond à un MenuSection.name actif pour ce teamId.
                 Si `Section` est vide, l'item devient « non assigné ».
flow:            "use server" → updateMenuItemSchema →
                 si data.Section non vide, menuSection.findFirst →
                 prisma.menuItem.update → revalidatePath (/menu).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/validations/menu", "@/lib/db"]
imports:         ["server-only", "@/lib/validations/menu", "@/lib/db",
                  "next/cache"]
exports:         ["updateMenuItem"]
useBy:           ["@/components/menu/MenuItemForm.tsx"]

userStories:     ["*en tant que je veux modifier un plat"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { updateMenuItemSchema } from "@/lib/validations/menu";
import { prisma } from "@/lib/db";

export type UpdateMenuItemResult = { ok: true } | { ok: false; error: string };

export async function updateMenuItem(
  raw: unknown,
): Promise<UpdateMenuItemResult> {
  const parsed = updateMenuItemSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Entrée invalide",
    };
  }

  const { id, ...data } = parsed.data;

  try {
    // Vérification d'intégrité uniquement si une section est fournie.
    if (data.Section && data.teamId) {
      const section = await prisma.menuSection.findFirst({
        where: {
          teamId: data.teamId,
          name: data.Section,
          status: { not: "ARCHIVED" },
        },
        select: { id: true },
      });
      if (!section) {
        return {
          ok: false,
          error: `La section « ${data.Section} » n'existe pas pour ce restaurant`,
        };
      }
    }

    const updated = await prisma.menuItem.update({
      where: { id },
      data,
      select: {
        workspace: { select: { slug: true } },
        team: { select: { slug: true } },
      },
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