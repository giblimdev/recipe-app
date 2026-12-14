/*
path :           app/(app)/business/workspace/[id]/teams/new/page.tsx
tag :            ["team", "page", "create", "crud", "workspace"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page de création d'une Team pour un Workspace donné.
flow:            NewTeamPage → <Suspense> → NewTeamContent
                 (await params → connection() → TeamForm create).
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/components/workspace/TeamForm.tsx"]
imports:         ["react", "next/server", "@/components/workspace/TeamForm"]
exports:         ["default NewTeamPage"]
useBy:           []

userStories:     ["*en tant que je veux créer une équipe"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { TeamForm } from "@/components/workspace/TeamForm";

type PageProps = { params: Promise<{ id: string }> };

async function NewTeamContent({ params }: PageProps) {
  const { id } = await params;
  await connection();

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Nouvelle équipe
      </h1>
      <TeamForm mode="create" workspaceId={id} />
    </>
  );
}

export default function NewTeamPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement du formulaire…
          </div>
        }
      >
        <NewTeamContent params={params} />
      </Suspense>
    </main>
  );
}