/*
path :           lib/allergen/types.ts
tag :            ["allergen", "types", "core", "superadmin"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Types du domaine Allergen. AllergenRow est la projection
                 prête pour l'UI (allergène + ingredientCount). AllergenJsonRow
                 est la ligne JSON importable (id optionnel, name requis,
                 description optionnelle, displayOrder optionnel). Les types
                 Create/Update sont les contrats internes du service.
                 Aligné sur le schéma Prisma (Allergen : id, name @unique,
                 description?, displayOrder Int, ingredients M:N).

flow :           consommé par schemas.ts, queries.ts, service.ts, actions.ts
                 et tous les composants allergen/*.

ecosystem :      Allergen = [
                   "@/actions/allergen/actions.ts",
                   "@/app/superadmin/allergens/page.tsx",
                   "@/app/superadmin/layout.tsx",
                   "@/components/allergen/AllergenGrid.tsx",
                   "@/components/allergen/AllergenJsonManager.tsx",
                   "@/components/allergen/AllergenList.tsx",
                   "@/components/allergen/FormAllergen.tsx",
                   "@/lib/allergen/queries.ts",
                   "@/lib/allergen/schemas.ts",
                   "@/lib/allergen/service.ts",
                   "@/lib/allergen/types.ts",
                 ]
relatedFiles :   ["@/lib/allergen/schemas.ts", "@/lib/allergen/queries.ts", "@/lib/allergen/service.ts"]
imports :        []
exports :        ["AllergenRow", "AllergenJsonRow", "AllergenImportResult", "CreateAllergenInput", "UpdateAllergenInput"]
useBy :          ["@/lib/allergen/schemas.ts", "@/lib/allergen/queries.ts", "@/lib/allergen/service.ts", "@/components/allergen/AllergenList.tsx"]

userStories :    ["*en tant que développeur je veux des types Allergen stables et partagés"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export type AllergenRow = {
  id: string;
  name: string;
  description: string | null;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
  ingredientCount: number;
};

export type AllergenJsonRow = {
  id?: string;
  name: string;
  description?: string;
  displayOrder?: number;
};

export type AllergenImportResult = {
  created: number;
  updated: number;
  unchanged: number;
};

export type CreateAllergenInput = {
  name: string;
  description?: string;
};

export type UpdateAllergenInput = {
  name?: string;
  description?: string;
};