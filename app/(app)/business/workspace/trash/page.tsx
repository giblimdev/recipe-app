/*
path :           app/(app)/business/workspace/trash/page.tsx
tag :            ["workspace", "page", "trash", "crud", "tenant"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Corbeille des workspaces (status = ARCHIVED).
flow:            TrashWorkspacesPage → <Suspense> →
                 TrashWorkspacesList (connection() → findMany where
                 status ARCHIVED → WorkspaceCard + Restore/HardDelete).
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/db", "@/components/workspace/WorkspaceCard.tsx",
                  "@/components/workspace/RestoreWorkspaceButton.tsx",
                  "@/components/workspace/HardDeleteWorkspaceButton.tsx"]
imports:         ["react", "next/server", "@/lib/db",
                  "@/components/ui/card",
                  "@/components/workspace/WorkspaceCard",
                  "@/components/workspace/RestoreWorkspaceButton",
                  "@/components/workspace/HardDeleteWorkspaceButton"]
exports:         ["default TrashWorkspacesPage"]
useBy:           []

userStories:     ["*en tant que je veux consulter la corbeille des workspaces"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { WorkspaceCard } from "@/components/workspace/WorkspaceCard";
import { RestoreWorkspaceButton } from "@/components/workspace/RestoreWorkspaceButton";
import { HardDeleteWorkspaceButton } from "@/components/workspace/HardDeleteWorkspaceButton";

async function TrashWorkspacesList() {
  await connection();

  const workspaces = await prisma.workspace.findMany({
    where: { status: "ARCHIVED" },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      status: true,
    },
  });

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Corbeille — Workspaces
      </h1>

      {workspaces.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Corbeille vide</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Aucun workspace archivé.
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
              actions={
                <div className="flex gap-1.5">
                  <RestoreWorkspaceButton id={ws.id} />
                  <HardDeleteWorkspaceButton id={ws.id} />
                </div>
              }
            />
          ))}
        </div>
      )}
    </>
  );
}

export default function TrashWorkspacesPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement de la corbeille…
          </div>
        }
      >
        <TrashWorkspacesList />
      </Suspense>
    </main>
  );
}