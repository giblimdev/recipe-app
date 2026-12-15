/*
path :           app/superadmin/layout.tsx
tag :            ["superadmin", "layout", "server-component", "v1"]
projectId :      <UltimateBaseApp>
type :           layout
generic :        false

role :           Layout du segment /superadmin. V1 : AUCUN contrôle de rôle
                 (conforme au guide §4). La sidebar de navigation globale
                 (AppSidebar) est déjà rendue par un layout ancêtre (root ou
                 (app)) — ce layout ne fait qu'envelopper le contenu dans un
                 container cohérent pour les pages superadmin. V2 : ajouter
                 ici la vérification isSuperAdmin(session.user.platformRole)
                 + redirect si non autorisé.

flow :           children → div container mx-auto max-w-6xl + padding.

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
relatedFiles :   ["@/app/superadmin/allergens/page.tsx", "@/modules/rbac/platform-role.ts"]
imports :        []
exports :        ["default SuperadminLayout"]
useBy :          ["@/app/superadmin/allergens/page.tsx"]

userStories :    ["*en tant que super admin je veux une zone d'administration cohérente",
                  "*en tant que développeur je veux un point unique pour ajouter le guard V2"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

// V2 : add role guard here
// import { getSession } from "@/lib/auth/session";
// import { isSuperAdmin } from "@/modules/rbac/platform-role";
// import { redirect } from "next/navigation";
//
// const session = await getSession();
// if (!session || !isSuperAdmin(session.user.platformRole)) {
//   redirect("/business/workspaces");
// }

export default function SuperadminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col">{children}</div>
  );
}