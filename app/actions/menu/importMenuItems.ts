/*
path :           app/actions/menu/importMenuItems.ts
tag :            ["menu", "item", "action", "import", "json", "crud",
                  "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Import en masse de MenuItem depuis un tableau JSON.
                 Pour chaque entrée :
                 - si un plat du même nom existe pour ce restaurant →
                   update (les champs fournis seulement) ;
                 - sinon → create.
                 Retourne le nombre créés / mis à jour + les erreurs.
flow:            "use server" → zod { workspaceId, teamId, items[] } →
                 pour chaque item : findFirst({ teamId, name }) →
                 update | create → revalidatePath (/menu/items).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/validations/menu", "@/lib/db"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["importMenuItems", "ImportMenuItemsResult"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/import/page.tsx"]

userStories:     ["*en tant que je veux importer/modifier des plats en masse via JSON"]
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

const itemSchema = z.object({
  Section: z.string().trim().max(120).optional().nullable(),
  name: z.string().trim().min(1),
  description: z.string().trim().max(1000).optional().nullable(),
  imageUrl: z.string().trim().max(5_000_000).optional().nullable(),
  isVegetarian: z.boolean().optional(),
  isVegan: z.boolean().optional(),
  isSpicy: z.boolean().optional(),
  isGlutenFree: z.boolean().optional(),
  isAvailable: z.boolean().optional(),
  displayOrder: z.number().int().nonnegative().optional(),
});

const schema = z.object({
  workspaceId: z.string().cuid(),
  teamId: z.string().cuid(),
  items: z.array(itemSchema).min(1),
});

export type ImportMenuItemsResult =
  | { ok: true; created: number; updated: number; errors: string[] }
  | { ok: false; error: string };

export async function importMenuItems(
  raw: unknown,
): Promise<ImportMenuItemsResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Entrée invalide",
    };
  }

  const { workspaceId, teamId, items } = parsed.data;

  try {
    let created = 0;
    let updated = 0;
    const errors: string[] = [];

    for (const item of items) {
      try {
        const existing = await prisma.menuItem.findFirst({
          where: { teamId, name: item.name },
          select: { id: true },
        });

        const data = {
          Section: item.Section ?? "",
          name: item.name,
          description: item.description ?? null,
          imageUrl: item.imageUrl ?? null,
          isVegetarian: item.isVegetarian ?? false,
          isVegan: item.isVegan ?? false,
          isSpicy: item.isSpicy ?? false,
          isGlutenFree: item.isGlutenFree ?? false,
          isAvailable: item.isAvailable ?? true,
          displayOrder: item.displayOrder ?? 0,
        };

        if (existing) {
          await prisma.menuItem.update({
            where: { id: existing.id },
            data,
          });
          updated += 1;
        } else {
          await prisma.menuItem.create({
            data: {
              ...data,
              workspaceId,
              teamId,
            },
          });
          created += 1;
        }
      } catch (e) {
        errors.push(
          `« ${item.name} » : ${e instanceof Error ? e.message : "erreur"}`,
        );
      }
    }

    const ws = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      select: { slug: true },
    });
    const team = await prisma.team.findUnique({
      where: { id: teamId },
      select: { slug: true },
    });
    if (ws && team) {
      revalidatePath(`/business/workspace/${ws.slug}/teams/${team.slug}/menu`);
      revalidatePath(
        `/business/workspace/${ws.slug}/teams/${team.slug}/menu/items`,
      );
    }

    return { ok: true, created, updated, errors };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Import impossible",
    };
  }
}