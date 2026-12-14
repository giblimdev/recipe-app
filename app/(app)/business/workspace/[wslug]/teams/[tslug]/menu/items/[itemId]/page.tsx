/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/items/[itemId]/page.tsx
tag :            ["menu", "item", "page", "detail", "crud",
                  "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page détail d'un MenuItem (plat). Affiche image, nom,
                 description, section, caractéristiques (végé/vegan/
                 épicé/sans gluten), disponibilité. Liens Éditer / Retour.
flow:            MenuItemDetailPage → <Suspense> → MenuItemDetailContent
                 (await params { wslug, tslug, itemId } → connection() →
                 workspace.findUnique by slug → team.findFirst by
                 { workspaceId, slug } → menuItem.findFirst by
                 { id: itemId, teamId } → notFound()).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db", "@/components/ui/card", "@/components/ui/badge",
                  "@/components/ui/button"]
imports:         ["react", "next/server", "next/link", "next/navigation",
                  "@/lib/db", "@/components/ui/card", "@/components/ui/badge",
                  "@/components/ui/button"]
exports:         ["default MenuItemDetailPage"]
useBy:           []

userStories:     ["*en tant que je veux consulter un plat"]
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
  params: Promise<{ wslug: string; tslug: string; itemId: string }>;
};

async function MenuItemDetailContent({ params }: PageProps) {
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
      createdAt: true,
      updatedAt: true,
    },
  });
  if (!item) notFound();

  const base = `/business/workspace/${workspace.slug}/teams/${team.slug}/menu`;
  const detailHref = `${base}/items/${item.id}`;

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {item.name}
          </h1>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            {item.Section ? `/${item.Section}` : "Non assigné à une section"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`${detailHref}/edit`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Éditer
          </Link>
          <Link
            href={base}
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Retour à la carte
          </Link>
        </div>
      </header>

      <div className="flex flex-wrap gap-1.5">
        <Badge variant={item.isAvailable ? "default" : "outline"}>
          {item.isAvailable ? "Dispo" : "Rupture"}
        </Badge>
        {item.isVegetarian ? (
          <Badge className="bg-green-500/15 text-green-700 dark:text-green-300">
            Végé
          </Badge>
        ) : null}
        {item.isVegan ? (
          <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
            Vegan
          </Badge>
        ) : null}
        {item.isSpicy ? (
          <Badge className="bg-red-500/15 text-red-700 dark:text-red-300">
            🌶️ Épicé
          </Badge>
        ) : null}
        {item.isGlutenFree ? (
          <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300">
            Sans gluten
          </Badge>
        ) : null}
        <Badge variant="outline">ordre {item.displayOrder}</Badge>
      </div>

      {item.imageUrl ? (
        <div className="overflow-hidden rounded-xl border">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.imageUrl}
            alt={item.name}
            className="max-h-80 w-full object-cover"
          />
        </div>
      ) : null}

      {item.description ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Description</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {item.description}
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Informations</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1 text-sm text-muted-foreground">
          <p>
            <span className="font-medium text-foreground">Section :</span>{" "}
            {item.Section || "Non assignée"}
          </p>
          <p>
            <span className="font-medium text-foreground">Créé le :</span>{" "}
            {new Intl.DateTimeFormat("fr-FR", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }).format(item.createdAt)}
          </p>
          <p>
            <span className="font-medium text-foreground">Modifié le :</span>{" "}
            {new Intl.DateTimeFormat("fr-FR", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }).format(item.updatedAt)}
          </p>
        </CardContent>
      </Card>
    </>
  );
}

export default function MenuItemDetailPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement du plat…
          </div>
        }
      >
        <MenuItemDetailContent params={params} />
      </Suspense>
    </main>
  );
}