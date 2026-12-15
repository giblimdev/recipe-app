/*
path :           app/business/workspaces/[workspaceId]/teams/[teamId]/menus/[menuId]/page.tsx
tag :            ["menu", "page", "detail", "server-component", "dynamic"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false

role :           Page détail d'un menu. Charge menu + sections + items
                 (par Section name) + recipes (pour le select du MenuItem).

flow :           connection() → session → workspace → team → menu → notFound
                 → Promise.all(sections, items, recipes) → <MenuDetailView />.

userStories :    ["*en tant qu'utilisateur je veux gérer un menu avec ses catégories et articles"]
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
import {
  getMenuByIdInTeam,
  getMenuSections,
  getMenuItemsBySectionNames,
  getRecipesForMenu,
} from "@/lib/menu/queries";
import { MenuDetailView } from "@/components/menu/MenuDetailView";

export const instant = false;

export default async function MenuDetailPage({
  params,
}: {
  params: Promise<{ workspaceId: string; teamId: string; menuId: string }>;
}) {
  await connection();

  const session = await getSession();
  if (!session) redirect("/auth/login");

  const { workspaceId, teamId, menuId } = await params;
  const workspace = await getWorkspaceForUser(workspaceId, session.user.id);
  if (!workspace) notFound();

  const team = await getTeamByIdInWorkspace(teamId, workspaceId);
  if (!team) notFound();

  const menu = await getMenuByIdInTeam(menuId, workspaceId, teamId);
  if (!menu) notFound();

  const sections = await getMenuSections(menuId);
  const sectionNames = sections.map((s) => s.name);

  const [items, recipes] = await Promise.all([
    getMenuItemsBySectionNames(workspaceId, teamId, sectionNames),
    getRecipesForMenu(workspaceId),
  ]);

  return (
    <MenuDetailView
      workspaceId={workspaceId}
      teamId={teamId}
      teamName={team.name}
      menu={menu}
      sections={sections}
      items={items}
      recipes={recipes}
    />
  ); 
}