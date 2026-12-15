/*
path :           app/(app)/business/workspaces/[workspaceId]/page.tsx
tag :            ["workspace", "page", "detail", "server-component", "dynamic"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false

role :           Page serveur de la fiche détaillée d'un workspace. Charge la
                 session, la workspace scopée utilisateur (notFound() si
                 l'utilisateur n'a pas de Membership ACTIVE). Rend
                 WorkspaceDetailView (client) qui gère consultation + édition
                 inline.

                 ⚠️ Next 16.4.5 : `instant = false` seul ignoré → ajouter
                 `await connection()` avant getSession() et await params.
                 ⚠️ redirect("/login") — route group (auth) invisible.

flow :           connection() → getSession() → redirect("/authlogin") si null →
                 await params → getWorkspaceForUser → notFound() si null →
                 <WorkspaceDetailView />.

ecosystem :      Workspace = [...]
relatedFiles :   ["@/lib/workspaces/queries.ts", "@/components/workspaces/WorkspaceDetailView.tsx"]
imports :        ["next/navigation", "next/server", "@/lib/auth/session", "@/lib/workspaces/queries", "@/components/workspaces/WorkspaceDetailView"]
exports :        ["instant", "default WorkspaceDetailPage"]
useBy :          ["@/components/workspaces/WorkspaceDetailView.tsx"]

userStories :    ["*en tant qu'utilisateur je veux voir et modifier les informations de mon workspace"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true 
scriptChecked :  ✔true
*/

import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getWorkspaceForUser } from "@/lib/workspaces/queries";
import { WorkspaceDetailView } from "@/components/workspaces/WorkspaceDetailView";

export const instant = false;

export default async function WorkspaceDetailPage({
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

  return <WorkspaceDetailView workspace={workspace} />;
} 