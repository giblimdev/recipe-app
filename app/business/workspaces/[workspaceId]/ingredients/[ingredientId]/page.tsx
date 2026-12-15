/*
path :           app/business/workspaces/[workspaceId]/ingredients/[ingredientId]/page.tsx
tag :            ["ingredient", "page", "detail", "server-component", "dynamic"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false

role :           Page détail d'un ingrédient. Vérifie la session, le workspace,
                 charge l'ingrédient scopé + recettes utilisatrices + référentiels
                 (pour l'édition). Rend IngredientDetailView (client).

flow :           connection() → getSession → redirect → getWorkspaceForUser
                 → notFound → getIngredientByIdInWorkspace → notFound si null
                 → Promise.all(usedInRecipes, allergens, categories) →
                 <IngredientDetailView />.

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/lib/ingredient/queries.ts", "@/components/ingredient/IngredientDetailView.tsx"]
imports :        ["next/navigation", "next/server", "@/lib/auth/session", "@/lib/workspaces/queries", "@/lib/ingredient/queries", "@/lib/allergen/queries", "@/lib/ingredient-category/queries", "@/components/ingredient/IngredientDetailView"]
exports :        ["instant", "default IngredientDetailPage"]
useBy :          ["@/components/ingredient/IngredientDetailView.tsx"]

userStories :    ["*en tant qu'utilisateur je veux voir le détail d'un ingrédient et ses recettes utilisatrices"]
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
  getIngredientByIdInWorkspace,
  getUsedInRecipes,
} from "@/lib/ingredient/queries";
import { getAllAllergens } from "@/lib/allergen/queries";
import { getAllIngredientCategories } from "@/lib/ingredient-category/queries";
import { IngredientDetailView } from "@/components/ingredient/IngredientDetailView";

export const instant = false;

export default async function IngredientDetailPage({
  params,
}: {
  params: Promise<{ workspaceId: string; ingredientId: string }>;
}) {
  await connection();

  const session = await getSession();
  if (!session) redirect("/auth/login");

  const { workspaceId, ingredientId } = await params;
  const workspace = await getWorkspaceForUser(workspaceId, session.user.id);
  if (!workspace) notFound();

  const ingredient = await getIngredientByIdInWorkspace(
    ingredientId,
    workspaceId,
  );
  if (!ingredient) notFound();

  const [usedInRecipes, allergens, categories] = await Promise.all([
    getUsedInRecipes(ingredientId),
    getAllAllergens(),
    getAllIngredientCategories(),
  ]);

  return (
    <IngredientDetailView
      workspaceId={workspaceId}
      workspaceName={workspace.name}
      ingredient={ingredient}
      usedInRecipes={usedInRecipes}
      allergens={allergens.map((a) => ({ id: a.id, name: a.name }))}
      categories={categories.map((c) => ({ id: c.id, name: c.name }))}
    />
  );
}