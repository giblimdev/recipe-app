/*
path :           app/business/workspaces/page.tsx
tag :            ["workspace", "page", "list", "server-component", "dynamic"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false  

role :           Page serveur de la liste des workspaces de l'utilisateur
                 connecté. Dépend de la session (headers/cookies) → blocking
                 route obligatoire.

                 ⚠️ Next 16.4.5 : `instant = false` seul ignoré → on ajoute
                 `await connection()` avant getSession().
                 ⚠️ redirect("/auth/login") — le route group (auth) n'apparaît
                 pas dans l'URL. Pas "/auth/login".

flow :           connection() → getSession() → redirect("/login") si null →
                 getWorkspacesByUser() → <WorkspacesView />.

ecosystem :      Workspace = [...]
relatedFiles :   ["@/lib/workspaces/queries.ts", "@/components/workspaces/WorkspacesView.tsx"]
imports :        ["next/navigation", "next/server", "@/lib/auth/session", "@/lib/workspaces/queries", "@/components/workspaces/WorkspacesView"]
exports :        ["instant", "default WorkspacesPage"]
useBy :          ["@/components/workspaces/WorkspacesView.tsx"]

userStories :    ["*en tant qu'utilisateur je veux voir la liste de mes workspaces"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getWorkspacesByUser } from "@/lib/workspaces/queries";
import { WorkspacesView } from "@/components/workspaces/WorkspacesView";

export const instant = false;

export default async function WorkspacesPage() {
  await connection();

  const session = await getSession();
  if (!session) redirect("/auth/login");

  const workspaces = await getWorkspacesByUser(session.user.id);

  return <WorkspacesView workspaces={workspaces} />;
}