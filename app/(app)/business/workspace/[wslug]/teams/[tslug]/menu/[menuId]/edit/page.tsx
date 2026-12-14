/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/[menuId]/edit/page.tsx
tag :            ["menu", "page", "edit", "crud", "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page d'édition d'un Menu. Charge le menu (scopé au team) et
                 rend MenuForm mode edit.
flow:            EditMenuPage → <Suspense> → EditMenuContent
                 (await params { wslug, tslug, menuId } → connection() →
                 workspace.findUnique by slug → team.findFirst by
                 { workspaceId, slug } → menu.findFirst by
                 { id: menuId, teamId } → notFound() → MenuForm edit).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db", "@/components/menu/MenuForm"]
imports:         ["react", "next/server", "next/navigation", "@/lib/db",
                  "@/components/menu/MenuForm"]
exports:         ["default EditMenuPage"]
useBy:           []

userStories:     ["*en tant que je veux éditer une carte"]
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
  params: Promise<{ wslug: string; tslug: string; menuId: string }>;
};

async function EditMenuContent({ params }: PageProps) {
  const { wslug, tslug, menuId } = await params;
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

  const menu = await prisma.menu.findFirst({
    where: { id: menuId, teamId: team.id },
    select: {
      id: true,
      name: true,
      description: true,
      displayOrder: true,
      status: true,
    },
  });
  if (!menu) notFound();

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Éditer la carte
      </h1>
      <MenuForm
        mode="edit"
        workspaceId={workspace.id}
        teamId={team.id}
        workspaceSlug={workspace.slug}
        teamSlug={team.slug}
        initial={{
          id: menu.id,
          name: menu.name,
          description: menu.description,
          displayOrder: menu.displayOrder,
          status: menu.status as "ACTIVE" | "INACTIVE" | "ARCHIVED",
        }}
      />
    </>
  );
}

export default function EditMenuPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement de la carte…
          </div>
        }
      >
        <EditMenuContent params={params} />
      </Suspense>
    </main>
  );
}