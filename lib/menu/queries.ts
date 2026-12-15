/*
path :           lib/menu/queries.ts
tag :            ["menu", "queries", "prisma", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Lectures Prisma isolées Menu (scopées workspace+team).

                 ⚠️ Import dynamique de @/lib/db dans chaque fonction
                 (évite randomBytes de PrismaNeon au module load).

userStories :    ["*en tant qu'utilisateur je veux lister les menus d'une team",
                  "*en tant qu'utilisateur je veux charger un menu avec ses sections et items"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type {
  MenuItemRow,
  MenuRow,
  MenuSectionRow,
  RecipeRef,
} from "@/lib/menu/types";

export async function getMenusByTeam(
  workspaceId: string,
  teamId: string,
): Promise<MenuRow[]> {
  const { prisma } = await import("@/lib/db");

  const rows = await prisma.menu.findMany({
    where: { workspaceId, teamId },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { sections: true } } },
  });

  return rows.map((r) => ({
    id: r.id,
    workspaceId: r.workspaceId,
    teamId: r.teamId,
    displayOrder: r.displayOrder,
    name: r.name,
    description: r.description,
    status: r.status,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    sectionCount: r._count.sections,
  }));
}

export async function getMenuByIdInTeam(
  menuId: string,
  workspaceId: string,
  teamId: string,
): Promise<MenuRow | null> {
  const { prisma } = await import("@/lib/db");

  const r = await prisma.menu.findFirst({
    where: { id: menuId, workspaceId, teamId },
    include: { _count: { select: { sections: true } } },
  });

  if (!r) return null;

  return {
    id: r.id,
    workspaceId: r.workspaceId,
    teamId: r.teamId,
    displayOrder: r.displayOrder,
    name: r.name,
    description: r.description,
    status: r.status,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    sectionCount: r._count.sections,
  };
}

export async function getMenuSections(
  menuId: string,
): Promise<MenuSectionRow[]> {
  const { prisma } = await import("@/lib/db");

  const rows = await prisma.menuSection.findMany({
    where: { menuId },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });

  return rows.map((r) => ({
    id: r.id,
    workspaceId: r.workspaceId,
    teamId: r.teamId,
    menuId: r.menuId,
    displayOrder: r.displayOrder,
    name: r.name,
    description: r.description,
    status: r.status,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  }));
}

/**
 * Charge les items dont la Section (string) correspond à une des sections
 * de ce menu. Retourne tous les items team-scopés qui matchent.
 */
export async function getMenuItemsBySectionNames(
  workspaceId: string,
  teamId: string,
  sectionNames: string[],
): Promise<MenuItemRow[]> {
  const { prisma } = await import("@/lib/db");

  if (sectionNames.length === 0) return [];

  const rows = await prisma.menuItem.findMany({
    where: {
      workspaceId,
      teamId,
      Section: { in: sectionNames },
    },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });

  return rows.map((r) => ({
    id: r.id,
    workspaceId: r.workspaceId,
    teamId: r.teamId,
    recipeId: r.recipeId,
    displayOrder: r.displayOrder,
    Section: r.Section,
    name: r.name,
    description: r.description,
    imageUrl: r.imageUrl,
    isVegetarian: r.isVegetarian,
    isVegan: r.isVegan,
    isSpicy: r.isSpicy,
    isGlutenFree: r.isGlutenFree,
    isAvailable: r.isAvailable,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  }));
}

export async function getRecipesForMenu(
  workspaceId: string,
): Promise<RecipeRef[]> {
  const { prisma } = await import("@/lib/db");

  const rows = await prisma.recipe.findMany({
    where: { workspaceId, deletedAt: null },
    select: { recipeid: true, title: true },
    orderBy: { title: "asc" },
  });

  return rows.map((r) => ({ id: r.recipeid, title: r.title }));
}