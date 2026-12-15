/*
path :           app/superadmin/ingredient-categories/page.tsx
tag :            ["ingredient-category", "page", "list", "server-component"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false

role :           Page liste des catégories d'ingrédients. Fetch toutes les
                 catégories (triées par displayOrder) + _count, et rend
                 IngredientCategoriesView (client) qui gère la vue liste/grille,
                 le DnD, la modale de création/édition, et le dialog de
                 suppression.

                 ⚠️ Next 16 + Cache Components : la page lit la DB sans
                 "use cache" → instant = false pour désactiver le prerender.

flow :           getAllIngredientCategories() → <IngredientCategoriesView />.

ecosystem :      IngredientCategory = [...]
relatedFiles :   ["@/lib/ingredient-category/queries.ts", "@/components/ingredient-category/IngredientCategoriesView.tsx"]
imports :        ["@/lib/ingredient-category/queries", "@/components/ingredient-category/IngredientCategoriesView"]
exports :        ["default IngredientCategoriesPage", "instant"]
useBy :          ["@/components/ingredient-category/IngredientCategoriesView.tsx"]

userStories :    ["*en tant que super admin je veux voir la liste des catégories"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { getAllIngredientCategories } from "@/lib/ingredient-category/queries";
import { IngredientCategoriesView } from "@/components/ingredient-category/IngredientCategoriesView";

// Next 16 Cache Components : DB call sans "use cache" → blocking route.
export const instant = false;

export default async function IngredientCategoriesPage() {
  const categories = await getAllIngredientCategories();

  return <IngredientCategoriesView categories={categories} />;
}