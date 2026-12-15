/*
path :           actions/team/actions.ts
tag :            ["team", "actions", "server-action"]
projectId :      <UltimateBaseApp>
type :           action
generic :        false

role :           4 Server Actions Team (scopées workspace).
                 - createTeamAction(workspaceId, input)
                 - updateTeamAction(id, workspaceId, input)
                 - deleteTeamAction(id, workspaceId)
                 - reorderTeamsAction(workspaceId, items)

userStories :    ["*en tant qu'utilisateur je veux CRUD mes établissements"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use server";

import { revalidatePath } from "next/cache";
import { toActionResult } from "@/lib/errors/to-action-result";
import { ActionError } from "@/lib/errors/action-error";
import { getSession } from "@/lib/auth/session";
import {
  createTeam,
  updateTeam,
  deleteTeam,
  reorderTeams,
} from "@/lib/team/service";
import {
  createTeamSchema,
  updateTeamSchema,
  reorderTeamsSchema,
} from "@/lib/team/schemas";
import type { ActionResult } from "@/lib/types/action-result";
import type { TeamRow } from "@/lib/team/types";

const listPath = (workspaceId: string) =>
  `/business/workspaces/${workspaceId}/teams`;
const detailPath = (workspaceId: string, teamId: string) =>
  `${listPath(workspaceId)}/${teamId}`;

export async function createTeamAction(
  workspaceId: string,
  input: unknown,
): Promise<ActionResult<TeamRow>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = createTeamSchema.safeParse(input);
    if (!parsed.success) {
      throw ActionError.invalidData(
        "Données invalides.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const created = await createTeam(workspaceId, parsed.data);
    revalidatePath(listPath(workspaceId));
    return created;
  });
}

export async function updateTeamAction(
  id: string,
  workspaceId: string,
  input: unknown,
): Promise<ActionResult<TeamRow>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = updateTeamSchema.safeParse(input);
    if (!parsed.success) {
      throw ActionError.invalidData(
        "Données invalides.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const updated = await updateTeam(id, workspaceId, parsed.data);
    revalidatePath(listPath(workspaceId));
    revalidatePath(detailPath(workspaceId, id));
    return updated;
  });
}

export async function deleteTeamAction(
  id: string,
  workspaceId: string,
): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    await deleteTeam(id, workspaceId);
    revalidatePath(listPath(workspaceId));
  });
}

export async function reorderTeamsAction(
  workspaceId: string,
  items: { id: string; displayOrder: number }[],
): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = reorderTeamsSchema.safeParse(items);
    if (!parsed.success) {
      throw ActionError.invalidData("Ordre invalide.");
    }

    await reorderTeams(workspaceId, parsed.data);
    revalidatePath(listPath(workspaceId));
  });
}