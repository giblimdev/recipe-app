/*
path :           app/business/workspaces/new/page.tsx
tag :            ["workspace", "page", "create", "server-component", "dynamic"]
projectId :      <UltimateBaseApp>
type :           page
generic :        false

role :           Page serveur de création d'un workspace. Vérifie la session,
                 rend BusinessPageHeader + CreateWorkspaceForm (client RHF).

                 ⚠️ Next 16.4.5 : `instant = false` seul ignoré → ajouter
                 `await connection()`.
                 ⚠️ redirect("/auth/login") — route group (auth) invisible.

flow :           connection() → getSession() → redirect("/login") si null →
                 rendu form.

ecosystem :      Workspace = [...]
relatedFiles :   ["@/components/workspaces/CreateWorkspaceForm.tsx", "@/lib/auth/session.ts"]
imports :        ["next/navigation", "next/server", "@/lib/auth/session", "@/components/shared/BusinessPageHeader", "@/components/workspaces/CreateWorkspaceForm"]
exports :        ["default NewWorkspacePage", "instant"]
useBy :          ["@/components/workspaces/CreateWorkspaceForm.tsx"]

userStories :    ["*en tant qu'utilisateur je veux créer un nouveau workspace"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSession } from "@/lib/auth/session";
import { BusinessPageHeader } from "@/components/shared/BusinessPageHeader";
import { CreateWorkspaceForm } from "@/components/workspaces/CreateWorkspaceForm";

export const instant = false;

export default async function NewWorkspacePage() {
  await connection();

  const session = await getSession();
  if (!session) redirect("/auth/login");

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