/*
path :           app/superadmin/allergens/page.tsx
tag :            ["allergen", "page", "superadmin", "server-component", "dynamic"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false

role :           Page serveur du référentiel global des allergènes. Charge
                 tous les allergènes via getAllAllergens() et rend
                 AllergensView (client).

                 ⚠️ Next 16.4.5 : `instant = false` seul ignoré sur cette
                 route → on ajoute `await connection()` avant tout accès DB.

flow :           connection() → getAllAllergens() → <AllergensView />.

ecosystem :      Allergen = [...]
relatedFiles :   ["@/lib/allergen/queries.ts", "@/components/allergen/AllergensView.tsx"]
imports :        ["next/server", "@/lib/allergen/queries", "@/components/allergen/AllergensView"]
exports :        ["instant", "default AllergensPage"]
useBy :          ["@/components/allergen/AllergensView.tsx"]

userStories :    ["*en tant que super admin je veux gérer le référentiel global des allergènes"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { connection } from "next/server";
import { getAllAllergens } from "@/lib/allergen/queries";
import { AllergensView } from "@/components/allergen/AllergensView";

export const instant = false;

export default async function AllergensPage() {
  await connection();

  const allergens = await getAllAllergens();
  return <AllergensView allergens={allergens} />;
}