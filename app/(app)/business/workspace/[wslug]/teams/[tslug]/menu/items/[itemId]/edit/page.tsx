/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/items/[itemId]/edit/page.tsx
tag :            ["menu", "item", "page", "edit", "crud",
                  "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page d'édition d'un MenuItem. Charge l'item + les sections
                 actives du restaurant, et rend MenuItemForm mode edit avec
                 la liste des sections en props.
flow:            EditMenuItemPage → <Suspense> → EditMenuItemContent
                 (await params { wslug, tslug, itemId } → connection() →
                 workspace.findUnique by slug → team.findFirst by
                 { workspaceId, slug } → menuItem.findFirst by
                 { id: itemId, teamId } → menuSection.findMany by teamId →
                 notFound() → MenuItemForm edit).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db", "@/components/menu/MenuItemForm"]
imports:         ["react", "next/server", "next/navigation", "@/lib/db",
                  "@/components/menu/MenuItemForm"]
exports:         ["default EditMenuItemPage"]
useBy:           []

userStories:     ["*en tant que je veux éditer un plat"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { MenuItemForm } from "@/components/menu/MenuItemForm";

type PageProps = {
  params: Promise<{ wslug: string; tslug: string; itemId: string }>;
};

async function EditMenuItemContent({ params }: PageProps) {
  const { wslug, tslug, itemId } = await params;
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

  const item = await prisma.menuItem.findFirst({
    where: { id: itemId, teamId: team.id },
    select: {
      id: true,
      Section: true,
      name: true,
      description: true,
      imageUrl: true,
      isVegetarian: true,
      isVegan: true,
      isSpicy: true,
      isGlutenFree: true,
      isAvailable: true,
      displayOrder: true,
    },
  });
  if (!item) notFound();

  const sections = await prisma.menuSection.findMany({
    where: { teamId: team.id, status: { not: "ARCHIVED" } },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    select: { name: true },
  });

  // Si la section de l'item a été archivée, on l'ajoute quand même à la
  // liste pour que le <Select> puisse l'afficher et que l'utilisateur
  // puisse en choisir une autre.
  const sectionNames = sections.map((s) => s.name);
  const allSections = sectionNames.includes(item.Section)
    ? sections
    : [{ name: item.Section }, ...sections];

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Éditer le plat
      </h1>
      <MenuItemForm
        mode="edit"
        workspaceId={workspace.id}
        teamId={team.id}
        workspaceSlug={workspace.slug}
        teamSlug={team.slug}
        sections={allSections}
        initial={{
          id: item.id,
          Section: item.Section,
          name: item.name,
          description: item.description,
          imageUrl: item.imageUrl,
          isVegetarian: item.isVegetarian,
          isVegan: item.isVegan,
          isSpicy: item.isSpicy,
          isGlutenFree: item.isGlutenFree,
          isAvailable: item.isAvailable,
          displayOrder: item.displayOrder,
        }}
      />
    </>
  );
}

export default function EditMenuItemPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement du plat…
          </div>
        }
      >
        <EditMenuItemContent params={params} />
      </Suspense>
    </main>
  );
}