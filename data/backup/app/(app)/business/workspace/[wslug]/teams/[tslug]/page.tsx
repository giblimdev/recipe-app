/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/page.tsx
tag :            ["team", "page", "detail", "crud", "workspace", "slug"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page détail d'une Team (par slug dans le workspace).
flow:            TeamDetailPage → <Suspense> → TeamDetailContent
                 (await params { wslug, tslug } → connection() →
                 workspace.findUnique by slug → team.findFirst by
                 { workspaceId, slug } → notFound()).
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/db", "@/components/ui/card", "@/components/ui/badge",
                  "@/components/ui/button"]
imports:         ["react", "next/server", "next/link", "next/navigation",
                  "@/lib/db", "@/components/ui/card", "@/components/ui/badge",
                  "@/components/ui/button"]
exports:         ["default TeamDetailPage"]
useBy:           []

userStories:     ["*en tant que je veux consulter une équipe"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

type PageProps = {
  params: Promise<{ wslug: string; tslug: string }>;
};

async function TeamDetailContent({ params }: PageProps) {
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
      status: true,
      displayOrder: true,
      _count: { select: { members: true } },
    },
  });
  if (!team) notFound();

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {team.name}
          </h1>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            /{workspace.slug}/{team.slug}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/business/workspace/${workspace.slug}/teams/${team.slug}/edit`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Éditer
          </Link>
          <Link
            href={`/business/workspace/${workspace.slug}/teams`}
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Retour
          </Link>
        </div>
      </header>

      <div className="flex flex-wrap gap-1.5">
        <Badge variant="secondary">{team.status}</Badge>
        <Badge variant="outline">{team._count.members} membres</Badge>
        <Badge variant="outline">ordre {team.displayOrder}</Badge>
      </div>

      {team.description ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Description</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {team.description}
          </CardContent>
        </Card>
      ) : null}
    </>
  );
}

export default function TeamDetailPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement de l&apos;équipe…
          </div>
        }
      >
        <TeamDetailContent params={params} />
      </Suspense>
    </main>
  );
}
