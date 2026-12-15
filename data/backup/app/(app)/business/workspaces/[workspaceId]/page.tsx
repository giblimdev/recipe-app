/*
path :           app/business/workspaces/[workspaceId]/page.tsx
tag :            ["workspace", "page", "detail", "inline-edit", "server-component"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false

role :           Page serveur de la fiche détaillée d'un workspace. Charge la
                 session, la workspace scopée utilisateur (retourne null si
                 l'utilisateur n'a pas de Membership ACTIVE → notFound()).
                 Rend WorkspaceDetailView (client) qui gère le mode consultation
                 et le mode édition INLINE (les champs deviennent inputs à leur
                 emplacement, sans modale ni FormWorkspace séparé — conforme
                 au guide §7.2). Le PATCH partiel est fait via
                 updateWorkspaceAction.

                 ⚠️ Next.js 16 + Cache Components : la route lit `headers()`
                 (via getSession) et `params` (segment dynamique). Elle est donc
                 déclarée `export const instant = false` pour désactiver le
                 prerender au build. Sans ça → erreur
                 "Next.js encountered uncached or runtime data during
                 prerendering".

flow :           getSession() → getWorkspaceForUser(workspaceId, userId) →
                 notFound() si null → <WorkspaceDetailView workspace={w} />.

ecosystem :      Workspace = [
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
relatedFiles :   ["@/lib/workspaces/queries.ts", "@/components/workspaces/WorkspaceDetailView.tsx"]
imports :        ["next/navigation", "@/lib/auth/session", "@/lib/workspaces/queries", "@/components/workspaces/WorkspaceDetailView"]
exports :        ["default WorkspaceDetailPage", "instant"]
useBy :          ["@/components/workspaces/WorkspaceDetailView.tsx"]

userStories :    ["*en tant qu'utilisateur je veux voir et modifier les informations de mon workspace",
                  "*en tant qu'utilisateur je veux éditer les champs directement dans la page"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/
/*manque streaming */
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { getWorkspaceForUser } from "@/lib/workspaces/queries";
import { WorkspaceDetailView } from "@/components/workspaces/WorkspaceDetailView";

// Next.js 16 + Cache Components : cette route lit la session (headers) et
// await params (segment dynamique). `instant = false` la déclare "blocking"
// et supprime l'erreur de prerender au build.
export const instant = false;

export default async function WorkspaceDetailPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { workspaceId } = await params;
  const workspace = await getWorkspaceForUser(workspaceId, session.user.id);
  if (!workspace) notFound();

  return <WorkspaceDetailView workspace={workspace} />;
}