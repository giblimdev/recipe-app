/*
path :           app/(app)/business/workspaces/page.tsx
tag :            ["workspace", "page", "list", "server-component", "dynamic"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false

role :           Page serveur de la liste des workspaces de l'utilisateur
                 connecté. Le rendu dépend de la session (headers() → cookies)
                 → route déclarée bloquante via `export const instant = false`
                 pour respecter le mode Cache Components de Next.js 16.
                 Sans cette déclaration, l'accès aux APIs dynamiques hors
                 Suspense fait échouer le prerender au build.

flow :           getSession() → redirect si null → getWorkspacesByUser() →
                 <WorkspacesView workspaces={...} />.

ecosystem :      Workspace = [
                   "@/actions/workspace/actions.ts",
                   "@/app/(app)/business/workspaces/[workspaceId]/page.tsx",
                   "@/app/(app)/business/workspaces/new/page.tsx",
                   "@/app/(app)/business/workspaces/page.tsx",
                   "@/components/workspace/CreateWorkspaceForm.tsx",
                   "@/components/workspace/WorkspaceCard.tsx",
                   "@/components/workspace/WorkspaceDetailView.tsx",
                   "@/components/workspace/WorkspacesView.tsx",
                   "@/lib/workspace/queries.ts",
                   "@/lib/workspace/schemas.ts",
                   "@/lib/workspace/service.ts",
                   "@/lib/workspace/types.ts",
                 ]
relatedFiles :   ["@/lib/workspace/queries.ts", "@/components/workspace/WorkspacesView.tsx"]
imports :        ["next/navigation", "@/lib/auth/session", "@/lib/workspace/queries", "@/components/workspace/WorkspacesView"]
exports :        ["instant", "default WorkspacesPage"]
useBy :          ["@/components/workspace/WorkspacesView.tsx"]

userStories :    ["*en tant qu'utilisateur je veux voir la liste de mes workspaces"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { getWorkspacesByUser } from "@/lib/workspaces/queries";
import { WorkspacesView } from "@/components/workspaces/WorkspacesView";

// Route dynamique (accès session → cookies/headers). En mode Cache Components
// (Next 16), l'accès à une API dynamique hors Suspense fait échouer le
// prerender. `instant = false` déclare la route comme bloquante : rendu
// serveur à la demande, sans tentative de pré-rendu statique.
export const instant = false;

export default async function WorkspacesPage() {
  const session = await getSession();
  if (!session) redirect("/auth/login");

  const workspaces = await getWorkspacesByUser(session.user.id);

  return <WorkspacesView workspaces={workspaces} />;
}