/*
path :           app/superadmin/ingredient-categories/[catIngId]/page.tsx
tag :            ["ingredient-category", "page", "detail", "server-component"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false

role :           Page détail d'une catégorie. Fetch la catégorie et ses
                 ingrédients rattachés. notFound() si l'id est inconnu
                 → page 404 Next.js. Rend IngredientCategoryDetailView
                 (client) qui gère l'édition (modale FormIngredientCategory)
                 et la suppression (dialog bloquant si ingrédients présents).

                 ⚠️ Next 16 + Cache Components : params dynamique + DB calls
                 → instant = false.

flow :           Promise.all([getIngredientCategoryById, getCategoryIngredients])
                 → notFound() si null → <IngredientCategoryDetailView />.

ecosystem :      IngredientCategory = [...]
relatedFiles :   ["@/lib/ingredient-category/queries.ts", "@/components/ingredient-category/IngredientCategoryDetailView.tsx"]
imports :        ["next/navigation", "@/lib/ingredient-category/queries", "@/components/ingredient-category/IngredientCategoryDetailView"]
exports :        ["default IngredientCategoryDetailPage", "instant"]
useBy :          ["@/components/ingredient-category/IngredientCategoryDetailView.tsx"]

userStories :    ["*en tant que super admin je veux voir le détail d'une catégorie et ses ingrédients",
                  "*en tant que super admin je veux pouvoir modifier ou supprimer la catégorie depuis la fiche"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { notFound } from "next/navigation";
import {
  getIngredientCategoryById,
  getCategoryIngredients,
} from "@/lib/ingredient-category/queries";
import { IngredientCategoryDetailView } from "@/components/ingredient-category/IngredientCategoryDetailView";

// Next 16 Cache Components : params + DB calls → blocking route.
export const instant = false;

export default async function IngredientCategoryDetailPage({
  params,
}: {
  params: Promise<{ catIngId: string }>;
}) {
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