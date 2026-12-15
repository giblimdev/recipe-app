/*
path :           app/superadmin/allergens/page.tsx
tag :            ["allergen", "page", "superadmin", "server-component"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false

role :           Page serveur du référentiel global des allergènes. Charge
                 tous les allergènes via getAllAllergens() et rend
                 AllergensView (client) qui orchestre : liste/grille, recherche,
                 tri, DnD, création/édition via modale, suppression, import JSON.
                 Route déclarée bloquante (instant = false) car elle dépend de
                 la base — évite l'échec de prerender en mode Cache Components.

flow :           getAllAllergens() → <AllergensView allergens={...} />.

ecosystem :      Allergen = [
                   "@/actions/allergen/actions.ts",
                   "@/app/superadmin/allergens/page.tsx",
                   "@/app/superadmin/layout.tsx",
                   "@/components/allergen/AllergenGrid.tsx",
                   "@/components/allergen/AllergenJsonManager.tsx",
                   "@/components/allergen/AllergenList.tsx",
                   "@/components/allergen/AllergensView.tsx",
                   "@/components/allergen/FormAllergen.tsx",
                   "@/lib/allergen/queries.ts",
                   "@/lib/allergen/schemas.ts",
                   "@/lib/allergen/service.ts",
                   "@/lib/allergen/types.ts",
                 ]
relatedFiles :   ["@/lib/allergen/queries.ts", "@/components/allergen/AllergensView.tsx"]
imports :        ["@/lib/allergen/queries", "@/components/allergen/AllergensView"]
exports :        ["instant", "default AllergensPage"]
useBy :          ["@/components/allergen/AllergensView.tsx"]

userStories :    ["*en tant que super admin je veux gérer le référentiel global des allergènes"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { getAllAllergens } from "@/lib/allergen/queries";
import { AllergensView } from "@/components/allergen/AllergensView";

// Route dynamique (accès DB). Voir Phase 2 pour le détail.
export const instant = false;

export default async function AllergensPage() {
  const allergens = await getAllAllergens();
  return <AllergensView allergens={allergens} />;
}