/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/edit/page.tsx
tag :            ["team", "page", "edit", "crud", "workspace", "slug", "image"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page d'édition d'une Team (par slug dans le workspace).
flow:            EditTeamPage → <Suspense> → EditTeamContent
                 (await params { wslug, tslug } → connection() →
                 workspace.findUnique by slug → team.findFirst by
                 { workspaceId, slug } (avec imageUrl) → notFound() →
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
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { TeamForm } from "@/components/workspace/TeamForm";
import type { CreateTeamInput } from "@/lib/validations/workspace";

type PageProps = {
  params: Promise<{ wslug: string; tslug: string }>;
};

async function EditTeamContent({ params }: PageProps) {
  const { wslug, tslug } = await params;
  await connection();

  const workspace = await prisma.workspace.findUnique({
    where: { slug: wslug },
    select: { id: true, slug: true },
  });
  if (!workspace) notFound();

  const team = await prisma.team.findFirst({
    where: { workspaceId: workspace.id, slug: tslug },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      imageUrl: true,
      status: true,
      displayOrder: true,
    },
  });
  if (!team) notFound();

  const initial = {
    id: team.id,
    slug: team.slug,
    name: team.name,
    description: team.description,
    imageUrl: team.imageUrl,
    displayOrder: team.displayOrder,
    status: (team.status as CreateTeamInput["status"]) ?? "ACTIVE",
  };

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Éditer l&apos;équipe
      </h1>
      <TeamForm
        mode="edit"
        workspaceId={workspace.id}
        workspaceSlug={workspace.slug}
        initial={initial}
      />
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