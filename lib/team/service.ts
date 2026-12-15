/*
path :           lib/team/service.ts
tag :            ["team", "service", "transaction", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Logique métier Team (strictement scopée workspace).
                 - createTeam : displayOrder = max+1, catch P2002 (slug unique).
                 - updateTeam : check workspace (CROSS_WORKSPACE), update
                   name/description/status uniquement (slug immuable).
                 - deleteTeam : check workspace, BLOQUE si menus présents
                   (→ ActionError.conflict avec message explicite).
                 - reorderTeams : transaction + ownership check.

userStories :    ["*en tant qu'utilisateur je veux un service qui garantit l'isolation workspace",
                  "*en tant qu'utilisateur je veux bloquer la suppression si la team a des menus"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { Prisma } from "@/lib/generated/prisma/client";
import { ActionError } from "@/lib/errors/action-error";
import type {
  CreateTeamInput,
  TeamRow,
  UpdateTeamInput,
} from "@/lib/team/types";

async function getPrisma() {
  const { prisma } = await import("@/lib/db");
  return prisma;
}

function mapRow(r: {
  id: string;
  workspaceId: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  status: string;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
  _count: { menus: number };
}): TeamRow {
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

export async function createTeam(
  workspaceId: string,
  input: CreateTeamInput,
): Promise<TeamRow> {
  const prisma = await getPrisma();

  try {
    const maxOrder = await prisma.team.aggregate({
      where: { workspaceId },
      _max: { displayOrder: true },
    });
    const nextOrder = (maxOrder._max.displayOrder ?? -1) + 1;

    const created = await prisma.team.create({
      data: {
        workspaceId,
        name: input.name,
        slug: input.slug,
        description: input.description?.trim() || null,
        status: input.status,
        displayOrder: nextOrder,
      },
      include: { _count: { select: { menus: true } } },
    });

    return mapRow(created);
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2002"
    ) {
      throw ActionError.conflict(
        "Un établissement avec ce slug existe déjà dans ce workspace.",
      );
    }
    throw e;
  }
}

export async function updateTeam(
  id: string,
  workspaceId: string,
  input: UpdateTeamInput,
): Promise<TeamRow> {
  const prisma = await getPrisma();

  const existing = await prisma.team.findUnique({
    where: { id },
    select: { workspaceId: true },
  });
  if (!existing) throw ActionError.notFound("Établissement introuvable.");
  if (existing.workspaceId !== workspaceId) {
    throw ActionError.crossWorkspace(
      "Cet établissement appartient à un autre workspace.",
    );
  }

  const updated = await prisma.team.update({
    where: { id },
    data: {
      name: input.name,
      description: input.description?.trim() || null,
      status: input.status,
    },
    include: { _count: { select: { menus: true } } },
  });

  return mapRow(updated);
}

export async function deleteTeam(
  id: string,
  workspaceId: string,
): Promise<void> {
  const prisma = await getPrisma();

  const existing = await prisma.team.findUnique({
    where: { id },
    include: { _count: { select: { menus: true } } },
  });
  if (!existing) throw ActionError.notFound("Établissement introuvable.");
  if (existing.workspaceId !== workspaceId) {
    throw ActionError.crossWorkspace(
      "Cet établissement appartient à un autre workspace.",
    );
  }

  if (existing._count.menus > 0) {
    throw ActionError.conflict(
      `Cet établissement contient ${existing._count.menus} menu(s). Supprimez-les ou réaffectez-les avant de supprimer.`,
    );
  }

  await prisma.team.delete({ where: { id } });
}

export async function reorderTeams(
  workspaceId: string,
  items: { id: string; displayOrder: number }[],
): Promise<void> {
  const prisma = await getPrisma();

  const ids = items.map((i) => i.id);
  const owned = await prisma.team.count({
    where: { id: { in: ids }, workspaceId },
  });
  if (owned !== ids.length) {
    throw ActionError.crossWorkspace(
      "Un ou plusieurs établissements n'appartiennent pas à ce workspace.",
    );
  }

  await prisma.$transaction(
    items.map((item) =>
      prisma.team.update({
        where: { id: item.id },
        data: { displayOrder: item.displayOrder },
      }),
    ),
  );
}