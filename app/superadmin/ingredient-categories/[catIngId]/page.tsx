/*
path :           app/superadmin/ingredient-categories/[catIngId]/page.tsx
tag :            ["ingredient-category", "page", "detail", "server-component", "dynamic"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false

role :           Page détail d'une catégorie. Fetch catégorie + ingrédients
                 rattachés. notFound() si l'id est inconnu. Rend
                 IngredientCategoryDetailView (client).

                 ⚠️ Next 16.4.5 : `instant = false` seul ignoré → on ajoute
                 `await connection()` avant tout accès DB/params.

flow :           connection() → Promise.all([...queries]) → notFound() si null
                 → <IngredientCategoryDetailView />.

ecosystem :      IngredientCategory = [...]
relatedFiles :   ["@/lib/ingredient-category/queries.ts", "@/components/ingredient-category/IngredientCategoryDetailView.tsx"]
imports :        ["next/navigation", "next/server", "@/lib/ingredient-category/queries", "@/components/ingredient-category/IngredientCategoryDetailView"]
exports :        ["default IngredientCategoryDetailPage", "instant"]
useBy :          ["@/components/ingredient-category/IngredientCategoryDetailView.tsx"]

userStories :    ["*en tant que super admin je veux voir le détail d'une catégorie",
                  "*en tant que super admin je veux modifier/supprimer la catégorie"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  getIngredientCategoryById,
  getCategoryIngredients,
} from "@/lib/ingredient-category/queries";
import { IngredientCategoryDetailView } from "@/components/ingredient-category/IngredientCategoryDetailView";

export const instant = false;

export default async function IngredientCategoryDetailPage({
  params,
}: {
  params: Promise<{ catIngId: string }>;
}) {
  await connection();

  const { catIngId } = await params;

  const [category, ingredients] = await Promise.all([
    getIngredientCategoryById(catIngId),
    getCategoryIngredients(catIngId),
  ]);

  if (!category) notFound();

  return (
    <IngredientCategoryDetailView
      category={category}
      ingredients={ingredients}
    />
  );
}