/*
path :           lib/workspaces/service.ts
tag :            ["workspace", "service", "prisma", "transaction", "mutation"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Mutations métier Workspace. createWorkspaceWithOwner crée en
                 TRANSACTION un Workspace + une Membership OWNER/ACTIVE (jamais
                 l'un sans l'autre). Slug généré via ensureUniqueSlug. update
                 est un PATCH partiel qui ne transmet que les champs modifiés
                 et vérifie la Membership ACTIVE (rôle ≠ GUEST). deleteWorkspace
                 n'autorise que le rôle OWNER et refuse si des dépendances
                 (ingrédients, recettes, teams) existent → CONFLICT. Aucune
                 autorisation fine V1 : seul le contrôle technique des rôles
                 basiques (OWNER/GUEST) est fait pour éviter des suppressions
                 accidentelles — la sécurité fine arrive en V2.

flow :           Server Action → service → prisma.$transaction → retour.

ecosystem :      Workspaces = [
                   "@/actions/workspaces/actions.ts",
                   "@/app/business/workspaces/[workspaceId]/page.tsx",
                   "@/app/business/workspaces/new/page.tsx",
                   "@/app/business/workspaces/page.tsx",
                   "@/components/workspaces/CreateWorkspaceForm.tsx",
                   "@/components/workspaces/WorkspaceCard.tsx",
                   "@/components/workspaces/WorkspaceDetailView.tsx",
                   "@/components/workspaces/WorkspacesView.tsx",
                   "@/lib/workspaces/queries.ts",
                   "@/lib/workspaces/schemas.ts",
                   "@/lib/workspaces/service.ts",
                   "@/lib/workspaces/types.ts",
                 ]
relatedFiles :   ["@/lib/workspaces/types.ts", "@/lib/workspaces/schemas.ts", "@/lib/db.ts", "@/lib/errors/action-error.ts", "@/utils/slugify/index.ts"]
imports :        ["@/lib/db", "@/lib/errors/action-error", "@/utils/slugify", "@/lib/workspace/types"]
exports :        ["createWorkspaceWithOwner", "updateWorkspace", "deleteWorkspace"]
useBy :          ["@/actions/workspaces/actions.ts"]

userStories :    ["*en tant qu'utilisateur je veux créer un workspace et en être propriétaire",
                  "*en tant qu'utilisateur je veux modifier mon workspace",
                  "*en tant qu'utilisateur je veux supprimer un workspace vide"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { prisma } from "@/lib/db";
import { ActionError } from "@/lib/errors/action-error";
import { ensureUniqueSlug, slugify } from "@/utils/slugify/index"; 
import type {
  CreateWorkspaceInput,
  UpdateWorkspaceInput,
  WorkspaceStatus,
} from "@/lib/workspaces/types"; 

export async function createWorkspaceWithOwner(
  userId: string,
  input: CreateWorkspaceInput,
): Promise<{ id: string; name: string; slug: string }> {
  const trimmedName = input.name.trim();
  if (!trimmedName) throw ActionError.invalidData("Nom requis");

  return prisma.$transaction(async (tx) => {
    const baseSlug = slugify(trimmedName) || "workspace";
    const slug = await ensureUniqueSlug(baseSlug, async (candidate) => {
      const existing = await tx.workspace.findUnique({
        where: { slug: candidate },
        select: { id: true },
      });
      return existing !== null;
    });

    const workspace = await tx.workspace.create({
      data: {
        name: trimmedName,
        slug,
        description: input.description?.trim() || null,
        status: "ACTIVE",
      },
      select: { id: true, name: true, slug: true },
    });

    await tx.membership.create({
      data: {
        workspaceId: workspace.id,
        userId,
        role: "OWNER",
        status: "ACTIVE",
      },
    });

    return workspace;
  });
}

export async function updateWorkspace(
  workspaceId: string,
  userId: string,
  input: UpdateWorkspaceInput,
): Promise<{
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: string;
  updatedAt: Date;
}> {
  const membership = await prisma.membership.findUnique({
    where: { workspaceId_userId: { workspaceId, userId } },
    select: { role: true, status: true },
  });

  if (!membership || membership.status !== "ACTIVE") {
    throw ActionError.notFound("Workspace introuvable");
  }

  if (membership.role === "GUEST") {
    throw ActionError.forbidden(
      "Vous n'avez pas les droits pour modifier ce workspace",
    );
  }

  const data: {
    name?: string;
    description?: string | null;
    status?: WorkspaceStatus;
  } = {};

  if (input.name !== undefined) {
    const trimmed = input.name.trim();
    if (!trimmed) throw ActionError.invalidData("Nom requis");
    data.name = trimmed;
  }
  if (input.description !== undefined) {
    data.description = input.description.trim() || null;
  }
  if (input.status !== undefined) {
    data.status = input.status;
  }

  if (Object.keys(data).length === 0) {
    throw ActionError.invalidData("Aucune modification à enregistrer");
  }

  return prisma.workspace.update({
    where: { id: workspaceId },
    data,
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      status: true,
      updatedAt: true,
    },
  });
}

export async function deleteWorkspace(
  workspaceId: string,
  userId: string,
): Promise<void> {
  const membership = await prisma.membership.findUnique({
    where: { workspaceId_userId: { workspaceId, userId } },
    select: { role: true, status: true },
  });

  if (!membership || membership.status !== "ACTIVE") {
    throw ActionError.notFound("Workspace introuvable");
  }

  if (membership.role !== "OWNER") {
    throw ActionError.forbidden(
      "Seul le propriétaire peut supprimer ce workspace",
    );
  }

  const counts = await prisma.workspace.findUnique({
    where: { id: workspaceId },
    select: {
      _count: {
        select: { ingredients: true, recipes: true, teams: true },
      },
    },
  });

  if (!counts) throw ActionError.notFound("Workspace introuvable");

  const total =
    counts._count.ingredients +
    counts._count.recipes +
    counts._count.teams;

  if (total > 0) {
    throw ActionError.conflict(
      `Ce workspace contient ${total} élément(s) (ingrédients, recettes ou équipes). Videz-le avant de le supprimer.`,
    );
  }

  await prisma.workspace.delete({ where: { id: workspaceId } });
}
/*
Error: Module '"@/utils/slugify"' has no exported member 'ensureUniqueSlug'.
*/