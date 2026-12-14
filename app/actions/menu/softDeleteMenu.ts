/*
path :           app/actions/menu/softDeleteMenu.ts
tag :            ["menu", "action", "soft-delete", "crud", "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Soft delete d'un Menu : status → ARCHIVED. Invalide
                 TOUTE la branche team (page team + /menu +
                 /menu/categories + /menu/items) via revalidatePath
                 avec le 2e argument "layout" — sans ça, la page détail
                 de la team continue d'afficher le menu supprimé après
                 router.refresh() (cache d'une version antérieure).
flow:            "use server" → zod id → prisma.menu.update
                 { status: "ARCHIVED" } → revalidatePath(teamBase,
                 "layout") → { ok: true }.
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-menus-section.tsx"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["softDeleteMenu", "SoftDeleteMenuResult"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-menus-section.tsx"]

userStories:     ["*en tant que je veux archiver une carte",
                  "*en tant qu'utilisateur je veux supprimer un menu et voir la liste se mettre à jour sans F5"]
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

export async function softDeleteMenu(
  raw: unknown,
): Promise<SoftDeleteMenuResult> {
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

    // Invalide toute la branche team en une fois : page team elle-même,
    // /menu, /menu/categories, /menu/items. Évite le cache stale qui
    // laissait le menu supprimé visible jusqu'à un F5 manuel.
    const teamBase = `/business/workspace/${menu.workspace.slug}/teams/${menu.team.slug}`;
    revalidatePath(teamBase, "layout");

    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Archivage impossible",
    };
  }
}