/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/new/page.tsx
tag :            ["menu", "page", "create", "crud", "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page de création d'un Menu pour un restaurant donné.
flow:            NewMenuPage → <Suspense> → NewMenuContent
                 (await params { wslug, tslug } → connection() →
                 workspace.findUnique by slug → team.findFirst by
                 { workspaceId, slug } → notFound() → MenuForm create).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db", "@/components/menu/MenuForm"]
imports:         ["react", "next/server", "next/navigation", "@/lib/db",
                  "@/components/menu/MenuForm"]
exports:         ["default NewMenuPage"]
useBy:           []

userStories:     ["*en tant que je veux créer une carte"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { MenuForm } from "@/components/menu/MenuForm";

type PageProps = {
  params: Promise<{ wslug: string; tslug: string }>;
};

async function NewMenuContent({ params }: PageProps) {
  const { wslug, tslug } = await params;
  await connection();

  const workspace = await prisma.workspace.findUnique({
    where: { slug: wslug },
    select: { id: true, slug: true },
  });
  if (!workspace) notFound();

  const team = await prisma.team.findFirst({
    where: { workspaceId: workspace.id, slug: tslug },
    select: { id: true, slug: true },
  });
  if (!team) notFound();

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Nouvelle carte
      </h1>
      <MenuForm
        mode="create"
        workspaceId={workspace.id}
        teamId={team.id}
        workspaceSlug={workspace.slug}
        teamSlug={team.slug}
      />
    </>
  );
}

export default function NewMenuPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement du formulaire…
          </div>
        }
      >
        <NewMenuContent params={params} />
      </Suspense>
    </main>
  );
}