/*
path :           app/actions/menu/createMenuItem.ts
tag :            ["menu", "item", "action", "create", "crud", "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de création d'un MenuItem (plat).
                 MenuItem est INDÉPENDANT de MenuSection : si `Section` est
                 vide, on crée le plat sans vérification d'intégrité ; si
                 `Section` est fournie, on vérifie qu'elle correspond à un
                 MenuSection.name actif pour ce teamId.
                 DÉDOUBLONNAGE : refuse la création si un plat du même nom
                 existe déjà pour ce restaurant (évite les doublons quand
                 on applique deux fois le même JSON).
flow:            "use server" → createMenuItemSchema →
                 si Section non vide, menuSection.findFirst → si absent,
                 erreur → menuItem.findFirst({ teamId, name }) → si existe,
                 erreur → prisma.menuItem.create → revalidatePath (/menu).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/validations/menu", "@/lib/db"]
imports:         ["server-only", "@/lib/validations/menu", "@/lib/db",
                  "next/cache"]
exports:         ["createMenuItem"]
useBy:           ["@/components/menu/MenuItemForm.tsx"]

userStories:     ["*en tant que je veux ajouter un plat à une section",
                  "*en tant que je veux éviter les doublons"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { createMenuItemSchema } from "@/lib/validations/menu";
import { prisma } from "@/lib/db";

export type CreateMenuItemResult =
  | { ok: true; data: { id: string } }
  | { ok: false; error: string };

export async function createMenuItem(
  raw: unknown,
): Promise<CreateMenuItemResult> {
  const parsed = createMenuItemSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Entrée invalide",
    };
  }

  try {
    // Intégrité applicative uniquement si une section est fournie.
    if (parsed.data.Section) {
      const section = await prisma.menuSection.findFirst({
        where: {
          teamId: parsed.data.teamId,
          name: parsed.data.Section,
          status: { not: "ARCHIVED" },
        },
        select: { id: true },
      });
      if (!section) {
        return {
          ok: false,
          error: `La section « ${parsed.data.Section} » n'existe pas pour ce restaurant`,
        };
      }
    }

    // Dédoublonnage : refuse un plat du même nom dans le même restaurant.
    const existing = await prisma.menuItem.findFirst({
      where: {
        teamId: parsed.data.teamId,
        name: parsed.data.name,
      },
      select: { id: true },
    });
    if (existing) {
      return {
        ok: false,
        error: `Un plat nommé « ${parsed.data.name} » existe déjà dans ce restaurant`,
      };
    }

    const created = await prisma.menuItem.create({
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