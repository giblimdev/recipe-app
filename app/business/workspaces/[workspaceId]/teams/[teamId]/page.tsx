/*
path :           app/business/workspaces/[workspaceId]/teams/[teamId]/page.tsx
tag :            ["team", "page", "detail", "server-component", "dynamic"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false

role :           Page détail d'un établissement. Charge team scopé workspace
                 + ses menus. notFound() si l'id est inconnu.

flow :           connection() → session → workspace → team → notFound
                 → <TeamDetailView team menus />.

userStories :    ["*en tant qu'utilisateur je veux voir le détail d'un établissement et ses menus"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getWorkspaceForUser } from "@/lib/workspaces/queries";
import {
  getTeamByIdInWorkspace,
  getTeamMenus,
} from "@/lib/team/queries";
import { TeamDetailView } from "@/components/team/TeamDetailView";

export const instant = false;

export default async function TeamDetailPage({
  params,
}: {
  params: Promise<{ workspaceId: string; teamId: string }>;
}) {
  await connection();

  const session = await getSession(); 
  if (!session) redirect("/auth/login");

  const { workspaceId, teamId } = await params;
  const workspace = await getWorkspaceForUser(workspaceId, session.user.id);
  if (!workspace) notFound();

  const team = await getTeamByIdInWorkspace(teamId, workspaceId);
  if (!team) notFound();

  const menus = await getTeamMenus(teamId);

  return (
    <TeamDetailView
      workspaceId={workspaceId}
      workspaceName={workspace.name}
      team={team}
      menus={menus}
    />
  );
}