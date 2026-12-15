/*
path :           app/business/workspaces/[workspaceId]/ingredients/page.tsx
tag :            ["ingredient", "page", "list", "server-component", "dynamic"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false

role :           Page liste des ingrédients d'un workspace. Charge session,
                 workspace scopé user, ingrédients du workspace, référentiels
                 (allergènes + catégories) pour le formulaire. Rend
                 IngredientsView (client).

flow :           connection() → getSession → redirect → getWorkspaceForUser
                 → notFound si null → Promise.all(ingredients, allergens,
                 categories) → <IngredientsView />.

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/lib/ingredient/queries.ts", "@/components/ingredient/IngredientsView.tsx"]
imports :        ["next/navigation", "next/server", "@/lib/auth/session", "@/lib/workspaces/queries", "@/lib/ingredient/queries", "@/lib/allergen/queries", "@/lib/ingredient-category/queries", "@/components/ingredient/IngredientsView"]
exports :        ["instant", "default IngredientsPage"]
useBy :          ["@/components/ingredient/IngredientsView.tsx"]

userStories :    ["*en tant qu'utilisateur je veux voir la liste des ingrédients de mon workspace"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getWorkspaceForUser } from "@/lib/workspaces/queries";
import { getIngredientsByWorkspace } from "@/lib/ingredient/queries";
import { getAllAllergens } from "@/lib/allergen/queries";
import { getAllIngredientCategories } from "@/lib/ingredient-category/queries";
import { IngredientsView } from "@/components/ingredient/IngredientsView";
 
export const instant = false; 

export default async function IngredientsPage({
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

  const [ingredients, allergens, categories] = await Promise.all([
    getIngredientsByWorkspace(workspaceId),
    getAllAllergens(),
    getAllIngredientCategories(),
  ]);

  return (
    <IngredientsView
      workspaceId={workspaceId}
      workspaceName={workspace.name}
      ingredients={ingredients}
      allergens={allergens.map((a) => ({ id: a.id, name: a.name }))}
      categories={categories.map((c) => ({ id: c.id, name: c.name }))}
    />
  );
}