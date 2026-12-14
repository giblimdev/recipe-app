/*
path :           app/(app)/business/workspace/[wslug]/teams/new/page.tsx
tag :            ["team", "page", "create", "crud", "workspace"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page de création d'une Team pour un Workspace donné.
flow:            NewTeamPage → <Suspense> → NewTeamContent
                 (await params { wslug } → connection() →
                 workspace.findUnique by slug → TeamForm create).
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/components/workspace/TeamForm.tsx", "@/lib/db"]
imports:         ["react", "next/server", "next/navigation", "@/lib/db",
                  "@/components/workspace/TeamForm"]
exports:         ["default NewTeamPage"]
useBy:           []

userStories:     ["*en tant que je veux créer une équipe"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { TeamForm } from "@/components/workspace/TeamForm";

type PageProps = { params: Promise<{ wslug: string }> };

async function NewTeamContent({ params }: PageProps) {
  const { wslug } = await params;
  await connection();

  const workspace = await prisma.workspace.findUnique({
    where: { slug: wslug },
    select: { id: true, slug: true },
  });
  if (!workspace) notFound();

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Nouvelle équipe
      </h1>
      <TeamForm
        mode="create"
        workspaceId={workspace.id}
        workspaceSlug={workspace.slug}
      />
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