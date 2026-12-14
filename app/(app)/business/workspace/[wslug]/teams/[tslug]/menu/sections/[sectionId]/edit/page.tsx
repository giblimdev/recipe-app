/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/sections/[sectionId]/edit/page.tsx
tag :            ["menu", "section", "page", "edit", "crud",
                  "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page d'édition d'une MenuSection. Charge la section (scopée
                 au team) et rend MenuSectionForm mode edit. Le renommage
                 réaffecte automatiquement les MenuItem orphelins côté
                 action updateMenuSection (Section string = ancien name).
flow:            EditMenuSectionPage → <Suspense> → EditMenuSectionContent
                 (await params { wslug, tslug, sectionId } → connection() →
                 workspace.findUnique by slug → team.findFirst by
                 { workspaceId, slug } → menuSection.findFirst by
                 { id: sectionId, teamId } → notFound() →
                 MenuSectionForm edit).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db", "@/components/menu/MenuSectionForm"]
imports:         ["react", "next/server", "next/navigation", "@/lib/db",
                  "@/components/menu/MenuSectionForm"]
exports:         ["default EditMenuSectionPage"]
useBy:           []

userStories:     ["*en tant que je veux éditer une section de la carte"]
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

type PageProps = {
  params: Promise<{ wslug: string; tslug: string; sectionId: string }>;
};

async function EditMenuSectionContent({ params }: PageProps) {
  const { wslug, tslug, sectionId } = await params;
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

  const section = await prisma.menuSection.findFirst({
    where: { id: sectionId, teamId: team.id },
    select: {
      id: true,
      menuId: true,
      name: true,
      description: true,
      displayOrder: true,
      status: true,
    },
  });
  if (!section) notFound();

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Éditer la section
      </h1>
      <MenuSectionForm
        mode="edit"
        workspaceId={workspace.id}
        teamId={team.id}
        menuId={section.menuId}
        workspaceSlug={workspace.slug}
        teamSlug={team.slug}
        initial={{
          id: section.id,
          name: section.name,
          description: section.description,
          displayOrder: section.displayOrder,
          status: section.status as "ACTIVE" | "INACTIVE" | "ARCHIVED",
        }}
      />
    </>
  );
}

export default function EditMenuSectionPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement de la section…
          </div>
        }
      >
        <EditMenuSectionContent params={params} />
      </Suspense>
    </main>
  );
}