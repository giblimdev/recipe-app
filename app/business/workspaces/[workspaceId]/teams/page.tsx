/*
path :           app/business/workspaces/[workspaceId]/teams/page.tsx
tag :            ["team", "page", "list", "server-component", "dynamic"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false

role :           Page liste des établissements d'un workspace.

flow :           connection() → session → workspace → getTeamsByWorkspace
                 → <TeamsView />.

userStories :    ["*en tant qu'utilisateur je veux voir la liste des établissements de mon workspace"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getWorkspaceForUser } from "@/lib/workspaces/queries";
import { getTeamsByWorkspace } from "@/lib/team/queries";
import { TeamsView } from "@/components/team/TeamsView";

export const instant = false;

export default async function TeamsPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  await connection();

  const session = await getSession();
  if (!session) redirect("/auth/login");

  const { workspaceId } = await params;
  const workspace = await getWorkspaceForUser(workspaceId, session.user.id);
  if (!workspace) notFound();

  const teams = await getTeamsByWorkspace(workspaceId);

  return (
    <TeamsView
      workspaceId={workspaceId}
      workspaceName={workspace.name}
      teams={teams}
    />
  );
}