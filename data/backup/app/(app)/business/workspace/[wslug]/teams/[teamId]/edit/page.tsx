/*
path :           app/(app)/business/workspace/[id]/teams/[teamId]/edit/page.tsx
tag :            ["team", "page", "edit", "crud", "workspace"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page d'édition d'une Team.
flow:            EditTeamPage → <Suspense> → EditTeamContent
                 (await params → connection() → findUnique → notFound() →
                 TeamForm mode edit).
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/db", "@/components/workspace/TeamForm.tsx",
                  "@/lib/validations/workspace"]
imports:         ["react", "next/server", "next/navigation", "@/lib/db",
                  "@/components/workspace/TeamForm",
                  "@/lib/validations/workspace"]
exports:         ["default EditTeamPage"]
useBy:           []

userStories:     ["*en tant que je veux éditer une équipe"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { TeamForm } from "@/components/workspace/TeamForm";
import type { CreateTeamInput } from "@/lib/validations/workspace";

type PageProps = {
  params: Promise<{ id: string; teamId: string }>;
};

async function EditTeamContent({ params }: PageProps) {
  const { id, teamId } = await params;
  await connection();

  const team = await prisma.team.findUnique({
    where: { id: teamId },
    select: {
      id: true,
      workspaceId: true,
      name: true,
      slug: true,
      description: true,
      status: true,
      displayOrder: true,
    },
  });
  if (!team || team.workspaceId !== id) notFound();

  const initial = {
    id: team.id,
    name: team.name,
    slug: team.slug,
    description: team.description,
    displayOrder: team.displayOrder,
    status: (team.status as CreateTeamInput["status"]) ?? "ACTIVE",
  };

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Éditer l&apos;équipe
      </h1>
      <TeamForm mode="edit" workspaceId={id} initial={initial} />
    </>
  );
}

export default function EditTeamPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement de l&apos;équipe…
          </div>
        }
      >
        <EditTeamContent params={params} />
      </Suspense>
    </main>
  );
}