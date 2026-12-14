/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/items/new/page.tsx
tag :            ["menu", "item", "page", "create", "crud",
                  "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page de création d'un MenuItem. MenuItem est INDÉPENDANT
                 de MenuSection : on crée le plat d'abord, on lui assigne
                 une section ensuite (ici ou plus tard). La page ne bloque
                 donc PAS si aucune section n'existe : elle passe la liste
                 (éventuellement vide) à MenuItemForm, qui propose l'option
                 « Non assignée ».
flow:            NewMenuItemPage → <Suspense> → NewMenuItemContent
                 (await params { wslug, tslug } → searchParams { section } →
                 connection() → workspace.findUnique by slug →
                 team.findFirst by { workspaceId, slug } →
                 menuSection.findMany by teamId (status != ARCHIVED) →
                 MenuItemForm create avec sections + defaultSection).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db", "@/components/menu/MenuItemForm"]
imports:         ["react", "next/server", "next/navigation", "@/lib/db",
                  "@/components/menu/MenuItemForm"]
exports:         ["default NewMenuItemPage"]
useBy:           []

userStories:     ["*en tant que je veux créer un plat indépendamment d'une section",
                  "*en tant que je veux assigner une section à un plat plus tard"]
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
  params: Promise<{ wslug: string; tslug: string }>;
  searchParams: Promise<{ section?: string }>;
};

async function NewMenuItemContent({ params, searchParams }: PageProps) {
  const { wslug, tslug } = await params;
  const { section } = await searchParams;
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

  // MenuItem est indépendant de MenuSection : on charge les sections
  // disponibles pour alimenter le <Select>, mais leur absence n'empêche
  // PAS la création d'un plat.
  const sections = await prisma.menuSection.findMany({
    where: { teamId: team.id, status: { not: "ARCHIVED" } },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    select: { name: true },
  });

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Nouveau plat
      </h1>
      <MenuItemForm
        mode="create"
        workspaceId={workspace.id}
        teamId={team.id}
        workspaceSlug={workspace.slug}
        teamSlug={team.slug}
        sections={sections}
        defaultSection={section}
      />
    </>
  );
}

export default function NewMenuItemPage({ params, searchParams }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement du formulaire…
          </div>
        }
      >
        <NewMenuItemContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
