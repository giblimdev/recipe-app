/*
path :           lib/workspaces/queries.ts
tag :            ["workspace", "queries", "prisma", "read", "multi-tenant"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Lectures Prisma isolées pour Workspace, scopées utilisateur.
                 getWorkspacesByUser(userId) retourne les workspaces où
                 l'utilisateur a une Membership ACTIVE (jamais ceux des
                 autres utilisateurs). getWorkspaceForUser(id, userId)
                 retourne null si l'utilisateur n'a pas d'accès → notFound()
                 côté page. Projection en WorkspaceSummary (rôle courant +
                 counts ingrédients/recettes/teams) prête pour l'UI.

flow :           Server Component page → queries → projection → props
                 sérialisables (Date conservée, sérialisée par RSC).

ecosystem :      Workspace = [
                   "@/actions/workspace/actions.ts",
                   "@/app/business/workspace/[workspaceId]/page.tsx",
                   "@/app/business/workspace/new/page.tsx",
                   "@/app/business/workspace/page.tsx",
                   "@/components/workspace/CreateWorkspaceForm.tsx",
                   "@/components/workspace/WorkspaceCard.tsx",
                   "@/components/workspace/WorkspaceDetailView.tsx",
                   "@/components/workspace/WorkspacesView.tsx",
                   "@/lib/workspace/queries.ts",
                   "@/lib/workspace/schemas.ts",
                   "@/lib/workspace/service.ts",
                   "@/lib/workspace/types.ts",
                 ]
relatedFiles :   ["@/lib/workspace/types.ts", "@/lib/db.ts"]
imports :        ["@/lib/db", "@/lib/workspace/types"]
exports :        ["getWorkspacesByUser", "getWorkspaceForUser"]
useBy :          ["@/app/business/workspace/page.tsx", "@/app/business/workspace/[workspaceId]/page.tsx"]

userStories :    ["*en tant qu'utilisateur je veux voir uniquement mes workspaces",
                  "*en tant que développeur je veux des lectures Prisma scopées utilisateur"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { prisma } from "@/lib/db";
import type {
  WorkspaceRole,
  WorkspaceStatus,
  WorkspaceSummary,
} from "@/lib/workspaces/types";

export async function getWorkspacesByUser(
  userId: string,
): Promise<WorkspaceSummary[]> {
  const rows = await prisma.workspace.findMany({
    where: {
      members: {
        some: { userId, status: "ACTIVE" },
      },
    },
    include: {
      members: {
        where: { userId, status: "ACTIVE" },
        select: { role: true },
        take: 1,
      },
      _count: {
        select: { ingredients: true, recipes: true, teams: true },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return rows
    .filter((w) => w.members.length > 0)
    .map((w) => ({
      id: w.id,
      name: w.name,
      slug: w.slug,
      description: w.description,
      status: w.status as WorkspaceStatus,
      createdAt: w.createdAt,
      updatedAt: w.updatedAt,
      role: w.members[0].role as WorkspaceRole,
      counts: {
        ingredients: w._count.ingredients,
        recipes: w._count.recipes,
        teams: w._count.teams,
      },
    }));
}

export async function getWorkspaceForUser(
  workspaceId: string,
  userId: string,
): Promise<WorkspaceSummary | null> {
  const w = await prisma.workspace.findFirst({
    where: {
      id: workspaceId,
      members: {
        some: { userId, status: "ACTIVE" },
      },
    },
    include: {
      members: {
        where: { userId, status: "ACTIVE" },
        select: { role: true },
        take: 1,
      },
      _count: {
        select: { ingredients: true, recipes: true, teams: true },
      },
    },
  });

  if (!w || w.members.length === 0) return null;

  return {
    id: w.id,
    name: w.name,
    slug: w.slug,
    description: w.description,
    status: w.status as WorkspaceStatus,
    createdAt: w.createdAt,
    updatedAt: w.updatedAt,
    role: w.members[0].role as WorkspaceRole,
    counts: {
      ingredients: w._count.ingredients,
      recipes: w._count.recipes,
      teams: w._count.teams,
    },
  };
}