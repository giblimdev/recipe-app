/*
path :           app/superadmin/ingredient-categories/page.tsx
tag :            ["ingredient-category", "page", "list", "server-component", "dynamic"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false

role :           Page liste des catégories d'ingrédients. Fetch toutes les
                 catégories + _count, rend IngredientCategoriesView.

                 ⚠️ Next 16.4.5 : `instant = false` seul est ignoré sur cette
                 route (bug confirmé). On ajoute `await connection()` qui est
                 un marqueur runtime EXPLICITE — impossible à ignorer par
                 Next.js lors de l'analyse statique.

flow :           connection() → getAllIngredientCategories() →
                 <IngredientCategoriesView categories={categories} />.

ecosystem :      IngredientCategory = [...]
relatedFiles :   ["@/lib/ingredient-category/queries.ts", "@/components/ingredient-category/IngredientCategoriesView.tsx"]
imports :        ["next/server", "@/lib/ingredient-category/queries", "@/components/ingredient-category/IngredientCategoriesView"]
exports :        ["default IngredientCategoriesPage", "instant"]
useBy :          ["@/components/ingredient-category/IngredientCategoriesView.tsx"]

userStories :    ["*en tant que super admin je veux voir la liste des catégories"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { connection } from "next/server";
import { getAllIngredientCategories } from "@/lib/ingredient-category/queries";
import { IngredientCategoriesView } from "@/components/ingredient-category/IngredientCategoriesView";

export const instant = false;

export default async function IngredientCategoriesPage() {
  // Marqueur runtime explicite — force le rendu à la requête.
  await connection();

  const categories = await getAllIngredientCategories();

  return <IngredientCategoriesView categories={categories} />;
}