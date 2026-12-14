/*
path :           app/actions/team/createTeam.ts
tag :            ["team", "action", "create", "crud", "workspace", "slug", "image"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de création d'une Team rattachée à un Workspace.
                 Le slug n'est PAS fourni par le client : il est généré à
                 partir du name via slugify + ensureUniqueSlug dans le
                 périmètre (workspaceId, slug).
                 `imageUrl` est optionnel (URL http(s) ou data URL base64).
flow:            "use server" → createTeamSchema (sans slug) →
                 ensureUniqueSlug(slugify(name), exists(workspaceId, slug)) →
                 prisma.team.create (avec imageUrl) → revalidatePath.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/validations/workspace", "@/lib/db", "@/lib/utils/slug"]
imports:         ["server-only", "@/lib/validations/workspace", "@/lib/db",
                  "@/lib/utils/slug", "next/cache"]
exports:         ["createTeam"]
useBy:           ["@/components/workspace/TeamForm.tsx"]

userStories:     ["*en tant que je veux créer une équipe",
                  "*en tant que je veux que le slug soit généré automatiquement",
                  "*en tant que je veux ajouter une image à une équipe"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { createTeamSchema } from "@/lib/validations/workspace";
import { prisma } from "@/lib/db";
import { slugify, ensureUniqueSlug } from "@/lib/utils/slug";

export type CreateTeamResult =
  | { ok: true; data: { id: string; slug: string } }
  | { ok: false; error: string };

export async function createTeam(raw: unknown): Promise<CreateTeamResult> {
  const parsed = createTeamSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Entrée invalide",
    };
  }

  const { workspaceId, name, description, imageUrl, displayOrder, status } =
    parsed.data;

  try {
    // Génère un slug unique dans le périmètre du workspace.
    const slug = await ensureUniqueSlug(slugify(name), async (candidate) => {
      const found = await prisma.team.findFirst({
        where: { workspaceId, slug: candidate },
        select: { id: true },
      });
      return found !== null;
    });

    const created = await prisma.team.create({
      data: {
        workspaceId,
        name,
        slug,
        description: description ?? null,
        imageUrl: imageUrl ?? null,
        displayOrder: displayOrder ?? 0,
        status: status ?? "ACTIVE",
      },
      select: {
        id: true,
        slug: true,
        workspace: { select: { slug: true } },
      },
    });

    revalidatePath(`/business/workspace/${created.workspace.slug}/teams`);
    return { ok: true, data: { id: created.id, slug: created.slug } };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Création impossible",
    };
  }
}