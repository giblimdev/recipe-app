/*
path :           app/(app)/business/workspace/page.tsx
tag :            ["workspace", "page", "list", "crud", "tenant"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Liste des workspaces actifs + panneau import/export.
                 Rendu dynamique via <Suspense> (cacheComponents).
flow:            WorkspacesPage → <Suspense> → WorkspacesList
                 (await connection() → findMany where status != ARCHIVED →
                 WorkspaceCard + DeleteWorkspaceButton +
                 WorkspaceImportExport).
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/db", "@/components/workspace/WorkspaceCard.tsx",
                  "@/components/workspace/DeleteWorkspaceButton.tsx",
                  "@/components/workspace/WorkspaceImportExport.tsx",
                  "@/lib/workspace/serialize-workspaces.ts"]
imports:         ["react", "next/server", "next/link", "@/lib/db",
                  "@/components/ui/button", "@/components/ui/card",
                  "@/components/workspace/WorkspaceCard",
                  "@/components/workspace/DeleteWorkspaceButton",
                  "@/components/workspace/WorkspaceImportExport",
                  "@/lib/workspace/serialize-workspaces"]
exports:         ["default WorkspacesPage"]
useBy:           []

userStories:     ["*en tant que je veux lister les workspaces"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { WorkspaceCard } from "@/components/workspace/WorkspaceCard";
import { DeleteWorkspaceButton } from "@/components/workspace/DeleteWorkspaceButton";
import { WorkspaceImportExport } from "@/components/workspace/WorkspaceImportExport";
import { serializeWorkspacesToImportJson } from "@/lib/workspace/serialize-workspaces";

async function WorkspacesList() {
  await connection();

  const workspaces = await prisma.workspace.findMany({
    where: { status: { not: "ARCHIVED" } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      status: true,
    },
  });

  const jsonExport = serializeWorkspacesToImportJson(workspaces);

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Workspaces
          </h1>
          <p className="text-sm text-muted-foreground">
            {workspaces.length} workspace{workspaces.length > 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/business/workspace/new"
            className={buttonVariants({ size: "sm" })}
          >
            Nouveau
          </Link>
          <Link
            href="/business/workspace/trash"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Corbeille
          </Link>
        </div>
      </header>

      {workspaces.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Aucun workspace</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Créez votre premier workspace ou importez un JSON.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {workspaces.map((ws) => (
            <WorkspaceCard
              key={ws.id}
              id={ws.id}
              name={ws.name}
              slug={ws.slug}
              description={ws.description}
              status={ws.status}
              actions={<DeleteWorkspaceButton id={ws.id} />}
            />
          ))}
        </div>
      )}

      <WorkspaceImportExport exportJson={jsonExport} />
    </>
  );
}

export default function WorkspacesPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement des workspaces…
          </div>
        }
      >
        <WorkspacesList />
      </Suspense>
    </main>
  );
}