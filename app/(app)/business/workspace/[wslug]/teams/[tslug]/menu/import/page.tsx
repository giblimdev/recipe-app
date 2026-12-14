/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/import/page.tsx
tag :            ["menu", "item", "page", "import", "export", "json",
                  "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Éditeur JSON de la carte complète. Charge tous les plats
                 du restaurant dans un <Textarea> éditable. Boutons :
                 Exporter (recharge depuis la DB), Importer (envoie le
                 JSON à importMenuItems), Copier, Vider.
flow:            MenuImportPage → <Suspense> → MenuImportContent
                 (await params { wslug, tslug } → connection() →
                 workspace.findUnique by slug → team.findFirst by
                 { workspaceId, slug } → menuItem.findMany by teamId →
                 notFound() → MenuImportClient avec initialJson).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db", "@/app/actions/menu/importMenuItems",
                  "@/components/menu/MenuImportClient"]
imports:         ["react", "next/server", "next/navigation", "@/lib/db",
                  "@/components/menu/MenuImportClient"]
exports:         ["default MenuImportPage"]
useBy:           []

userStories:     ["*en tant que je veux importer/exporter la carte en JSON"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { MenuImportClient } from "@/components/menu/MenuImportClient";

type PageProps = {
  params: Promise<{ wslug: string; tslug: string }>;
};

async function MenuImportContent({ params }: PageProps) {
  const { wslug, tslug } = await params;
  await connection();

  const workspace = await prisma.workspace.findUnique({
    where: { slug: wslug },
    select: { id: true, slug: true },
  });
  if (!workspace) notFound();

  const team = await prisma.team.findFirst({
    where: { workspaceId: workspace.id, slug: tslug },
    select: { id: true, slug: true, name: true },
  });
  if (!team) notFound();

  const items = await prisma.menuItem.findMany({
    where: { teamId: team.id },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    select: {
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

  const initialJson = JSON.stringify(
    items.map((i) => ({
      Section: i.Section || null,
      name: i.name,
      description: i.description,
      imageUrl: i.imageUrl,
      isVegetarian: i.isVegetarian,
      isVegan: i.isVegan,
      isSpicy: i.isSpicy,
      isGlutenFree: i.isGlutenFree,
      isAvailable: i.isAvailable,
      displayOrder: i.displayOrder,
    })),
    null,
    2,
  );

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Import/Export JSON — {team.name}
      </h1>
      <MenuImportClient
        workspaceId={workspace.id}
        teamId={team.id}
        workspaceSlug={workspace.slug}
        teamSlug={team.slug}
        initialJson={initialJson}
      />
    </>
  );
}

export default function MenuImportPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement de l&apos;éditeur JSON…
          </div>
        }
      >
        <MenuImportContent params={params} />
      </Suspense>
    </main>
  );
}