/*
path :           actions/workspaces/actions.ts
tag :            ["workspace", "actions", "server-action", "mutation"]
projectId :      <UltimateBaseApp>
type :           action
generic :        false

role :           Server Actions du module Workspace. Trois actions :
                 createWorkspaceAction (crée workspace + membership OWNER en
                 transaction), updateWorkspaceAction (PATCH partiel, ne
                 transmet que les champs modifiés), deleteWorkspaceAction
                 (bloque si dépendances). Chacune vérifie la session via
                 getSession(), valide l'entrée via Zod, appelle le service,
                 revalide les routes concernées et retourne ActionResult<T>.
                 V1 : pas de contrôle fin des rôles plateforme (V2 : guard à
                 ajouter dans toActionResult / wrapper). Les rôles workspace
                 OWNER/GUEST sont contrôlés dans le service.

flow :           Client form → Server Action → getSession() → Zod.parse() →
                 service → prisma → revalidatePath → ActionResult<T>.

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
relatedFiles :   ["@/lib/workspace/service.ts", "@/lib/workspace/schemas.ts", "@/lib/auth/session.ts", "@/lib/errors/to-action-result.ts"]
imports :        ["next/cache", "@/lib/auth/session", "@/lib/errors/action-error", "@/lib/errors/to-action-result", "@/lib/types/action-result", "@/lib/workspace/schemas", "@/lib/workspace/service"]
exports :        ["createWorkspaceAction", "updateWorkspaceAction", "deleteWorkspaceAction"]
useBy :          ["@/components/workspace/CreateWorkspaceForm.tsx", "@/components/workspace/WorkspaceDetailView.tsx"]

userStories :    ["*en tant qu'utilisateur je veux créer, modifier et supprimer des workspaces de manière sécurisée"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/session";
import { ActionError } from "@/lib/errors/action-error";
import { toActionResult } from "@/lib/errors/to-action-result";
import type { ActionResult } from "@/lib/types/action-result";
import {
  createWorkspaceSchema,
  updateWorkspaceSchema,
} from "@/lib/workspaces/schemas";
import {
  createWorkspaceWithOwner,
  deleteWorkspace,
  updateWorkspace,
} from "@/lib/workspaces/service";

export async function createWorkspaceAction(
  input: unknown,
): Promise<ActionResult<{ id: string; name: string; slug: string }>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = createWorkspaceSchema.parse(input);
    const created = await createWorkspaceWithOwner(session.user.id, {
      name: parsed.name,
      description: parsed.description,
    });

    revalidatePath("/business/workspaces");
    return created;
  });
}

export async function updateWorkspaceAction(
  workspaceId: string,
  input: unknown,
): Promise<
  ActionResult<{
    id: string;
    name: string;
    slug: string;
    description: string | null;
    status: string;
    updatedAt: Date;
  }>
> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = updateWorkspaceSchema.parse(input);
    const updated = await updateWorkspace(workspaceId, session.user.id, parsed);

    revalidatePath("/business/workspaces");
    revalidatePath(`/business/workspaces/${workspaceId}`);
    return updated;
  });
}

export async function deleteWorkspaceAction(
  workspaceId: string,
): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    await deleteWorkspace(workspaceId, session.user.id);

    revalidatePath("/business/workspaces");
    return undefined;
  });
}