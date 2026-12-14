/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/sections/new/page.tsx
tag :            ["menu", "section", "page", "create", "crud",
                  "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page de création d'une MenuSection. Exige menuId en query.
flow:            NewMenuSectionPage → <Suspense> → NewMenuSectionContent
                 (await params { wslug, tslug } → searchParams { menuId } →
                 connection() → workspace.findUnique by slug →
                 team.findFirst by { workspaceId, slug } →
                 menu.findUnique by id (scopé au team) → notFound() →
                 MenuSectionForm create).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db", "@/components/menu/MenuSectionForm",
                  "@/components/ui/card"]
imports:         ["react", "next/server", "next/navigation", "@/lib/db",
                  "@/components/menu/MenuSectionForm",
                  "@/components/ui/card"]
exports:         ["default NewMenuSectionPage"]
useBy:           []

userStories:     ["*en tant que je veux ajouter une section à une carte"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { MenuSectionForm } from "@/components/menu/MenuSectionForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type PageProps = {
  params: Promise<{ wslug: string; tslug: string }>;
  searchParams: Promise<{ menuId?: string }>;
};

async function NewMenuSectionContent({ params, searchParams }: PageProps) {
  const { wslug, tslug } = await params;
  const { menuId } = await searchParams;
  await connection();

  if (!menuId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Carte requise</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Ouvrez une carte puis cliquez sur « + Section » pour en ajouter une.
        </CardContent>
      </Card>
    );
  }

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

  const menu = await prisma.menu.findFirst({
    where: { id: menuId, teamId: team.id },
    select: { id: true, name: true },
  });
  if (!menu) notFound();

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Nouvelle section — {menu.name}
      </h1>
      <MenuSectionForm
        mode="create"
        workspaceId={workspace.id}
        teamId={team.id}
        menuId={menu.id}
        workspaceSlug={workspace.slug}
        teamSlug={team.slug}
      />
    </>
  );
}

export default function NewMenuSectionPage({ params, searchParams }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement du formulaire…
          </div>
        }
      >
        <NewMenuSectionContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}