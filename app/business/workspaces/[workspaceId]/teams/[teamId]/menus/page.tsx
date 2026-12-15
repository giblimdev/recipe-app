/*
path :           app/business/workspaces/[workspaceId]/teams/[teamId]/menus/page.tsx
tag :            ["menu", "page", "list", "server-component", "dynamic"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false

role :           Page liste des menus d'une team.

flow :           connection() → session → workspace → team → getMenusByTeam
                 → <MenusView />.

userStories :    ["*en tant qu'utilisateur je veux voir les menus de mon établissement"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getWorkspaceForUser } from "@/lib/workspaces/queries";
import { getTeamByIdInWorkspace } from "@/lib/team/queries";
import { getMenusByTeam } from "@/lib/menu/queries";
import { MenusView } from "@/components/menu/MenusView";

export const instant = false;

export default async function MenusPage({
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

  const menus = await getMenusByTeam(workspaceId, teamId);

  return (
    <MenusView
      workspaceId={workspaceId}
      workspaceName={workspace.name}
      teamId={teamId}
      teamName={team.name}
      menus={menus}
    />
  );
}