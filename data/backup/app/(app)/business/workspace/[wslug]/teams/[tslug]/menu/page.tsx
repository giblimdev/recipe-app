/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/page.tsx
tag :            ["menu", "page", "list", "crud", "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Liste des menus d'un restaurant, avec leurs sections et
                 leurs plats. Jointure applicative côté serveur :
                 sections (menuSection.findMany) + items (menuItem.findMany)
                 → Map par Section → MenuSectionCard.
                 Hiérarchie des actions : + Plat (primaire) au niveau menu et
                 au niveau section, + Section (outline) au niveau menu,
                 Éditer (ghost) au niveau menu et section.
flow:            MenuPage → <Suspense> → MenuList
                 (await params { wslug, tslug } → connection() →
                 workspace.findUnique by slug → team.findFirst by
                 { workspaceId, slug } → menu.findMany with sections +
                 menuItem.findMany → notFound() → MenuSectionCard[]).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db", "@/components/menu/MenuSectionCard",
                  "@/components/ui/button", "@/components/ui/card"]
imports:         ["react", "next/server", "next/link", "next/navigation",
                  "@/lib/db", "@/components/ui/button", "@/components/ui/card",
                  "@/components/menu/MenuSectionCard"]
exports:         ["default MenuPage"]
useBy:           []

userStories:     ["*en tant que je veux consulter la carte d'un restaurant",
                  "*en tant que je veux ajouter un plat rapidement",
                  "*en tant que je veux gérer les sections d'un menu"]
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
import { MenuSectionCard } from "@/components/menu/MenuSectionCard";

type PageProps = {
  params: Promise<{ wslug: string; tslug: string }>;
};

async function MenuList({ params }: PageProps) {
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

  // 1) Les menus du restaurant (actifs), avec leurs sections actives
  const menus = await prisma.menu.findMany({
    where: { teamId: team.id, status: { not: "ARCHIVED" } },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    include: {
      sections: {
        where: { status: { not: "ARCHIVED" } },
        orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      },
    },
  });

  // 2) Les items du restaurant (indépendants des menus)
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

  // 3) Jointure applicative : items par Section
  const itemsBySection = new Map<string, typeof items>();
  for (const item of items) {
    const list = itemsBySection.get(item.Section) ?? [];
    list.push(item);
    itemsBySection.set(item.Section, list);
  }

  const base = `/business/workspace/${workspace.slug}/teams/${team.slug}/menu`;

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Carte — {team.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            {menus.length} menu{menus.length > 1 ? "s" : ""} ·{" "}
            {menus.reduce((acc, m) => acc + m.sections.length, 0)} section
            {menus.reduce((acc, m) => acc + m.sections.length, 0) > 1
              ? "s"
              : ""}{" "}
            · {items.length} plat{items.length > 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`${base}/new`} className={buttonVariants({ size: "sm" })}>
            + Nouvelle carte
          </Link>
          <Link
            href={`/business/workspace/${workspace.slug}/teams/${team.slug}`}
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Retour au restaurant
          </Link>
        </div>
      </header>

      {menus.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Aucune carte</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-start gap-3 text-sm text-muted-foreground">
            <p>Créez la première carte de ce restaurant.</p>
            <Link
              href={`${base}/new`}
              className={buttonVariants({ size: "sm" })}
            >
              + Nouvelle carte
            </Link>
          </CardContent>
        </Card>
      ) : (
        menus.map((menu) => {
          const sectionCount = menu.sections.length;
          const newSectionHref = `${base}/sections/new?menuId=${menu.id}`;
          const editMenuHref = `${base}/${menu.id}/edit`;
          const newItemHref = `${base}/items/new`;
          return (
            <section key={menu.id} className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold tracking-tight">
                    {menu.name}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {sectionCount} section{sectionCount > 1 ? "s" : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Link
                    href={newItemHref}
                    className={buttonVariants({ size: "sm" })}
                  >
                    + Plat
                  </Link>
                  <Link
                    href={newSectionHref}
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                    })}
                  >
                    + Section
                  </Link>
                  <Link
                    href={editMenuHref}
                    className={buttonVariants({ variant: "ghost", size: "sm" })}
                  >
                    Éditer
                  </Link>
                </div>
              </div>

              {sectionCount === 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Aucune section</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col items-start gap-3 text-sm text-muted-foreground">
                    <p>
                      Ajoutez une section (Entrées, Plats, Desserts…) pour
                      organiser votre carte. Vous pourrez ensuite ajouter des
                      plats dans chaque section.
                    </p>
                    <Link
                      href={newSectionHref}
                      className={buttonVariants({ size: "sm" })}
                    >
                      + Section
                    </Link>
                  </CardContent>
                </Card>
              ) : (
                <div className="flex flex-col gap-3">
                  {menu.sections.map((section) => (
                    <MenuSectionCard
                      key={section.id}
                      workspaceSlug={workspace.slug}
                      teamSlug={team.slug}
                      section={{
                        id: section.id,
                        name: section.name,
                        description: section.description,
                      }}
                      items={itemsBySection.get(section.name) ?? []}
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })
      )}
    </>
  );
}

export default function MenuPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement de la carte…
          </div>
        }
      >
        <MenuList params={params} />
      </Suspense>
    </main>
  );
}
