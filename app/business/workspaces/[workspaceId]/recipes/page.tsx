/*
path :           app/business/workspaces/[workspaceId]/recipes/page.tsx
tag :            ["recipe", "page", "list", "server-component", "dynamic"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false

role :           Page liste des recettes d'un workspace.

flow :           connection() → session → workspace → getRecipesByWorkspace
                 + getWorkspaceIngredientsForRecipe → <RecipesView />.

userStories :    ["*en tant qu'utilisateur je veux voir la liste des recettes de mon workspace"]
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
  getRecipesByWorkspace,
  getWorkspaceIngredientsForRecipe,
} from "@/lib/recipe/queries";
import { RecipesView } from "@/components/recipe/RecipesView";

export const instant = false;

export default async function RecipesPage({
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

  const [recipes, ingredients] = await Promise.all([
    getRecipesByWorkspace(workspaceId),
    getWorkspaceIngredientsForRecipe(workspaceId),
  ]);

  return (
    <RecipesView
      workspaceId={workspaceId}
      workspaceName={workspace.name}
      recipes={recipes}
      ingredients={ingredients}
    />
  );
}