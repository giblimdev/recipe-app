/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/items/page.tsx
tag :            ["menu", "item", "page", "list", "crud", "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Liste de TOUS les plats d'un restaurant (y compris
                 isAvailable = false). Tableau avec actions Voir / Éditer /
                 Supprimer. Lien vers création et import/export JSON.
flow:            MenuItemsPage → <Suspense> → MenuItemsList
                 (await params { wslug, tslug } → connection() →
                 workspace.findUnique by slug → team.findFirst by
                 { workspaceId, slug } → menuItem.findMany by teamId →
                 notFound()).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db", "@/components/ui/button", "@/components/ui/card"]
imports:         ["react", "next/server", "next/link", "next/navigation",
                  "@/lib/db", "@/components/ui/button", "@/components/ui/card",
                  "@/components/menu/MenuItemCard"]
exports:         ["default MenuItemsPage"]
useBy:           []

userStories:     ["*en tant que je veux voir tous les plats et les gérer"]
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
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MenuItemCard } from "@/components/menu/MenuItemCard";

type PageProps = {
  params: Promise<{ wslug: string; tslug: string }>;
};

async function MenuItemsList({ params }: PageProps) {
  const { wslug, tslug } = await params;
  await connection();

  const workspace = await prisma.workspace.findUnique({
    where: { slug: wslug },
    select: { id: true, slug: true },
  });
  if (!workspace) notFound();

  const team = await prisma.team.findFirst({
    where: { workspaceId: workspace.id, slug: tslug },
    select: { id: true, name: true, slug: true },
  });
  if (!team) notFound();

  const items = await prisma.menuItem.findMany({
    where: { teamId: team.id },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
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
    },
  });

  const base = `/business/workspace/${workspace.slug}/teams/${team.slug}/menu`;

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Tous les plats — {team.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            {items.length} plat{items.length > 1 ? "s" : ""} au total
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`${base}/items/new`}
            className={buttonVariants({ size: "sm" })}
          >
            + Plat
          </Link>
          <Link
            href={`${base}/import`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Import/Export JSON
          </Link>
          <Link
            href={base}
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Retour à la carte
          </Link>
        </div>
      </header>

      {items.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Aucun plat</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-start gap-3 text-sm text-muted-foreground">
            <p>Créez votre premier plat.</p>
            <Link
              href={`${base}/items/new`}
              className={buttonVariants({ size: "sm" })}
            >
              + Plat
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-2">
          {items.map((item) => (
            <MenuItemCard
              key={item.id}
              workspaceSlug={workspace.slug}
              teamSlug={team.slug}
              id={item.id}
              name={item.name}
              description={item.description}
              imageUrl={item.imageUrl}
              isVegetarian={item.isVegetarian}
              isVegan={item.isVegan}
              isSpicy={item.isSpicy}
              isGlutenFree={item.isGlutenFree}
              isAvailable={item.isAvailable}
            />
          ))}
        </div>
      )}
    </>
  );
}

export default function MenuItemsPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement des plats…
          </div>
        }
      >
        <MenuItemsList params={params} />
      </Suspense>
    </main>
  );
}