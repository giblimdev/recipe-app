/*
path :           lib/team/queries.ts
tag :            ["team", "queries", "prisma", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Lectures Prisma isolées pour Team (scopées workspace).
                 ⚠️ Import dynamique de @/lib/db dans chaque fonction
                 (pattern établi Phases 4-6 : évite randomBytes au module load).

userStories :    ["*en tant qu'utilisateur je veux lister les teams de mon workspace",
                  "*en tant qu'utilisateur je veux voir le détail d'une team et ses menus"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { TeamMenuRef, TeamRow } from "@/lib/team/types";

export async function getTeamsByWorkspace(
  workspaceId: string,
): Promise<TeamRow[]> {
  const { prisma } = await import("@/lib/db");

  const rows = await prisma.team.findMany({
    where: { workspaceId },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { menus: true } } },
  });

  return rows.map((r) => ({
    id: r.id,
    workspaceId: r.workspaceId,
    name: r.name,
    slug: r.slug,
    description: r.description,
    imageUrl: r.imageUrl,
    status: r.status,
    displayOrder: r.displayOrder,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    menuCount: r._count.menus,
  }));
}

export async function getTeamByIdInWorkspace(
  id: string,
  workspaceId: string,
): Promise<TeamRow | null> {
  const { prisma } = await import("@/lib/db");

  const r = await prisma.team.findFirst({
    where: { id, workspaceId },
    include: { _count: { select: { menus: true } } },
  });

  if (!r) return null;

  return {
    id: r.id,
    workspaceId: r.workspaceId,
    name: r.name,
    slug: r.slug,
    description: r.description,
    imageUrl: r.imageUrl,
    status: r.status,
    displayOrder: r.displayOrder,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    menuCount: r._count.menus,
  };
}

export async function getTeamMenus(teamId: string): Promise<TeamMenuRef[]> {
  const { prisma } = await import("@/lib/db");

  const rows = await prisma.menu.findMany({
    where: { teamId },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, status: true },
  });

  return rows;
}