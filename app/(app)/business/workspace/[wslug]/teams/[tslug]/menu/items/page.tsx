/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/items/page.tsx
tag :            ["menu", "item", "page", "list", "crud", "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Liste de TOUS les plats d'un restaurant, avec filtre
                 Tous / Disponibles / Ruptures via ?status=. Tableau avec
                 actions Voir / Éditer / Supprimer. Lien vers création et
                 import/export JSON.
flow:            MenuItemsPage → <Suspense> → MenuItemsList
                 (await params { wslug, tslug } → searchParams { status } →
                 connection() → workspace.findUnique by slug →
                 team.findFirst by { workspaceId, slug } →
                 menuItem.findMany by teamId (+ filtre isAvailable selon
                 status) → notFound()).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db", "@/components/ui/button", "@/components/ui/card"]
imports:         ["react", "next/server", "next/link", "next/navigation",
                  "@/lib/db", "@/components/ui/button", "@/components/ui/card",
                  "@/components/menu/MenuItemCard"]
exports:         ["default MenuItemsPage"]
useBy:           []

userStories:     ["*en tant que je veux voir tous les plats et les gérer",
                  "*en tant que je veux filtrer les plats disponibles / en rupture"]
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

type StatusFilter = "all" | "available" | "unavailable";

type PageProps = {
  params: Promise<{ wslug: string; tslug: string }>;
  searchParams: Promise<{ status?: string }>;
};

async function MenuItemsList({ params, searchParams }: PageProps) {
  const { wslug, tslug } = await params;
  const { status } = await searchParams;
  await connection();

  const filter: StatusFilter =
    status === "available" || status === "unavailable" ? status : "all";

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

  const where =
    filter === "available"
      ? { teamId: team.id, isAvailable: true }
      : filter === "unavailable"
        ? { teamId: team.id, isAvailable: false }
        : { teamId: team.id };

  const items = await prisma.menuItem.findMany({
    where,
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
  const itemsBase = `${base}/items`;

  const filters: { key: StatusFilter; label: string }[] = [
    { key: "all", label: "Tous" },
    { key: "available", label: "Disponibles" },
    { key: "unavailable", label: "Ruptures" },
  ];

  return (
    <>
      <header className="m-8 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Tous les plats — {team.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            {items.length} plat{items.length > 1 ? "s" : ""}
            {filter === "available"
              ? " disponibles"
              : filter === "unavailable"
                ? " en rupture"
                : " au total"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`${itemsBase}/new`}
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

      {/* Filtre de disponibilité */}
      <div className="flex flex-wrap gap-1.5">
        {filters.map((f) => {
          const href =
            f.key === "all" ? itemsBase : `${itemsBase}?status=${f.key}`;
          const isActive = filter === f.key;
          return (
            <Link
              key={f.key}
              href={href}
              className={buttonVariants({
                variant: isActive ? "default" : "outline",
                size: "sm",
              })}
            >
              {f.label}
            </Link>
          );
        })}
      </div>

      {items.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {filter === "available"
                ? "Aucun plat disponible"
                : filter === "unavailable"
                  ? "Aucun plat en rupture"
                  : "Aucun plat"}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-start gap-3 text-sm text-muted-foreground">
            <p>
              {filter === "available"
                ? "Aucun plat n'est marqué disponible pour l'instant."
                : filter === "unavailable"
                  ? "Tous les plats sont disponibles."
                  : "Créez votre premier plat."}
            </p>
            <Link
              href={`${itemsBase}/new`}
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

export default function MenuItemsPage({ params, searchParams }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement des plats…
          </div>
        }
      >
        <MenuItemsList params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
