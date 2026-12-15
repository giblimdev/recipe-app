/*
path :           app/business/workspaces/[workspaceId]/recipes/[recipeId]/page.tsx
tag :            ["recipe", "page", "detail", "server-component", "dynamic"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false

role :           Page détail d'une recette. Charge la recette scopée workspace,
                 les ingrédients du workspace (pour le form d'édition), et
                 passe le tout à RecipeDetailView.

flow :           connection() → session → workspace → recipe → notFound si null
                 → <RecipeDetailView />.

userStories :    ["*en tant qu'utilisateur je veux voir le détail d'une recette"]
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
  getRecipeByIdInWorkspace,
  getWorkspaceIngredientsForRecipe,
} from "@/lib/recipe/queries";
import { RecipeDetailView } from "@/components/recipe/RecipeDetailView";

export const instant = false;

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ workspaceId: string; recipeId: string }>;
}) {
  await connection();

  const session = await getSession();
  if (!session) redirect("/login");

  const { workspaceId, recipeId } = await params;
  const workspace = await getWorkspaceForUser(workspaceId, session.user.id);
  if (!workspace) notFound();

  const recipe = await getRecipeByIdInWorkspace(recipeId, workspaceId);
  if (!recipe) notFound();

  const ingredients = await getWorkspaceIngredientsForRecipe(workspaceId);

  return (
    <RecipeDetailView
      workspaceId={workspaceId}
      workspaceName={workspace.name}
      recipe={recipe}
      ingredients={ingredients}
    />
  );
}