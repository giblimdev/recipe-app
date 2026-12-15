/*
path :           app/business/workspaces/new/page.tsx
tag :            ["workspace", "page", "create", "server-component"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false

role :           Page serveur de création d'un workspace. Vérifie la session,
                 rend BusinessPageHeader + CreateWorkspaceForm (client RHF).
                 L'utilisateur est redirigé vers la fiche du workspace créé
                 par le formulaire lui-même (router.push).

                 ⚠️ Next 16 + Cache Components : getSession() lit headers()
                 → blocking route obligatoire (instant = false) sinon
                 l'erreur "uncached or runtime data during prerendering"
                 fait planter le build.

                 ⚠️ redirect("/login") — le route group (auth) n'apparaît
                 pas dans l'URL. L'ancien "/auth/login" pointait vers un 404.

flow :           getSession() → redirect("/login") si null → rendu form.

ecosystem :      Workspace = [
                   "@/actions/workspaces/actions.ts",
                   "@/app/business/workspaces/[workspaceId]/page.tsx",
                   "@/app/business/workspaces/new/page.tsx",
                   "@/app/business/workspaces/page.tsx",
                   "@/components/workspaces/CreateWorkspaceForm.tsx",
                   "@/components/workspaces/WorkspaceCard.tsx",
                   "@/components/workspaces/WorkspaceDetailView.tsx",
                   "@/components/workspaces/WorkspacesView.tsx",
                   "@/lib/workspaces/queries.ts",
                   "@/lib/workspaces/schemas.ts",
                   "@/lib/workspaces/service.ts",
                   "@/lib/workspaces/types.ts",
                 ]
relatedFiles :   ["@/components/workspaces/CreateWorkspaceForm.tsx", "@/lib/auth/session.ts"]
imports :        ["next/navigation", "@/lib/auth/session", "@/components/shared/BusinessPageHeader", "@/components/workspaces/CreateWorkspaceForm"]
exports :        ["default NewWorkspacePage", "instant"]
useBy :          ["@/components/workspaces/CreateWorkspaceForm.tsx"]

userStories :    ["*en tant qu'utilisateur je veux créer un nouveau workspace"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { BusinessPageHeader } from "@/components/shared/BusinessPageHeader";
import { CreateWorkspaceForm } from "@/components/workspaces/CreateWorkspaceForm";

// Next 16 Cache Components : getSession() lit headers() → blocking route.
export const instant = false;

export default async function NewWorkspacePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="mx-auto w-full max-w-2xl">
      <BusinessPageHeader
        title="Nouveau workspace"
        description="Créez un espace de travail pour organiser vos ingrédients, recettes et établissements."
        breadcrumb={[
          { label: "Workspaces", href: "/business/workspaces" },
          { label: "Nouveau" },
        ]}
      />
      <div className="p-4 sm:p-6">
        <CreateWorkspaceForm />
      </div>
    </div>
  );
}