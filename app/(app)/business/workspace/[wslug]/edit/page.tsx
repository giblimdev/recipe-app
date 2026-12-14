/*
path :           app/(app)/business/workspace/[wslug]/edit/page.tsx
tag :            ["workspace", "page", "edit", "crud", "tenant"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page d'édition d'un Workspace.
flow:            EditWorkspacePage → <Suspense> → EditWorkspaceContent
                 (await params → connection() → findUnique → notFound() →
                 WorkspaceForm mode edit).
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/db", "@/components/workspace/WorkspaceForm.tsx",
                  "@/lib/validations/workspace"]
imports:         ["react", "next/server", "next/navigation", "@/lib/db",
                  "@/components/workspace/WorkspaceForm",
                  "@/lib/validations/workspace"]
exports:         ["default EditWorkspacePage"]
useBy:           []

userStories:     ["*en tant que je veux éditer un workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { WorkspaceForm } from "@/components/workspace/WorkspaceForm";
import type { CreateWorkspaceInput } from "@/lib/validations/workspace";

type PageProps = { params: Promise<{ wslug: string }> };

async function EditWorkspaceContent({ params }: PageProps) {
  const { wslug } = await params;
  await connection();

  const ws = await prisma.workspace.findUnique({
    where: { slug: wslug },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      status: true,
    },
  });
  if (!ws) notFound();

  const initial = {
    id: ws.id,
    name: ws.name,
    slug: ws.slug,
    description: ws.description,
    status: (ws.status as CreateWorkspaceInput["status"]) ?? "ACTIVE",
  };

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Éditer le workspace
      </h1>
      <WorkspaceForm mode="edit" initial={initial} />
    </>
  );
}

export default function EditWorkspacePage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement du workspace…
          </div>
        }
      >
        <EditWorkspaceContent params={params} />
      </Suspense>
    </main>
  );
}
