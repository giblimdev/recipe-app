/*
path :           app/(app)/business/workspace/[wslug]/teams/page.tsx
tag :            ["team", "page", "list", "crud", "workspace"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Liste des teams d'un workspace (status != ARCHIVED).
                 Bouton Nouveau + lien vers le workspace.
flow:            TeamsPage → <Suspense> → TeamsList
                 (await params → connection() → workspace.findUnique +
                 team.findMany → TeamCard + soft delete via page détail).
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/db", "@/components/workspace/TeamCard.tsx",
                  "@/components/ui/button"]
imports:         ["react", "next/server", "next/link", "next/navigation",
                  "@/lib/db", "@/components/ui/button", "@/components/ui/card",
                  "@/components/workspace/TeamCard"]
exports:         ["default TeamsPage"]
useBy:           []

userStories:     ["*en tant que je veux lister les équipes d'un workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { TeamCard } from "@/components/workspace/TeamCard";

type PageProps = { params: Promise<{ id: string }> };

async function TeamsList({ params }: PageProps) {
  const { id } = await params;
  await connection();

  const workspace = await prisma.workspace.findUnique({
    where: { id },
    select: { id: true, name: true },
  });
  if (!workspace) notFound();

  const teams = await prisma.team.findMany({
    where: { workspaceId: id, status: { not: "ARCHIVED" } },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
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
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Équipes — {workspace.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            {teams.length} équipe{teams.length > 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/business/workspace/${workspace.id}/teams/new`}
            className={buttonVariants({ size: "sm" })}
          >
            Nouvelle équipe
          </Link>
          <Link
            href={`/business/workspace/${workspace.id}`}
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Retour
          </Link>
        </div>
      </header>

      {teams.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Aucune équipe</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Créez la première équipe de ce workspace.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <TeamCard
              key={team.id}
              workspaceId={workspace.id}
              id={team.id}
              name={team.name}
              slug={team.slug}
              description={team.description}
              status={team.status}
            />
          ))}
        </div>
      )}
    </>
  );
}

export default function TeamsPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement des équipes…
          </div>
        }
      >
        <TeamsList params={params} />
      </Suspense>
    </main>
  );
}
