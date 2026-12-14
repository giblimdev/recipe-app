/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/categories/page.tsx
tag :            ["menu", "section", "category", "page", "list", "crud",
                  "workspace", "team", "dnd"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Gestion des catégories (MenuSection) d'un restaurant.
                 Un seul board drag & drop en haut (toutes sections tous
                 menus confondus + « Non assignés »), liste des menus +
                 catégories en dessous (Éditer / Supprimer). Le board est
                 toujours visible, même sans catégorie. Une `key` calculée
                 sur les items force le remontage du board après un refresh
                 serveur (évite le useEffect de synchro).
flow:            MenuCategoriesPage → <Suspense> → MenuCategoriesList
                 (await params { wslug, tslug } → connection() →
                 workspace.findUnique by slug → team.findFirst by
                 { workspaceId, slug } → menu.findMany with sections +
                 menuItem.findMany → notFound() → MenuBoardDnd (1×, avec
                 key) + MenuSectionRow[] par menu).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db", "@/components/ui/button", "@/components/ui/card",
                  "@/components/menu/MenuSectionRow",
                  "@/components/menu/MenuBoardDnd"]
imports:         ["react", "next/server", "next/link", "next/navigation",
                  "@/lib/db", "@/components/ui/button", "@/components/ui/card",
                  "@/components/menu/MenuSectionRow",
                  "@/components/menu/MenuBoardDnd"]
exports:         ["default MenuCategoriesPage"]
useBy:           []

userStories:     ["*en tant que je veux gérer les catégories de mes menus",
                  "*en tant que je veux assigner un plat à une catégorie par drag & drop"]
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
import { MenuSectionRow } from "@/components/menu/MenuSectionRow";
import { MenuBoardDnd } from "@/components/menu/MenuBoardDnd";

type PageProps = {
  params: Promise<{ wslug: string; tslug: string }>;
};

async function MenuCategoriesList({ params }: PageProps) {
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

  const items = await prisma.menuItem.findMany({
    where: { teamId: team.id },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      Section: true,
      isAvailable: true,
    },
  });

  const countBySection = new Map<string, number>();
  for (const item of items) {
    const key = item.Section ?? "";
    countBySection.set(key, (countBySection.get(key) ?? 0) + 1);
  }

  // Un seul board : toutes les sections de tous les menus + « Non assignés ».
  const boardSections = menus.flatMap((m) =>
    m.sections.map((s) => ({ id: s.id, name: s.name })),
  );
  const boardItems = items.map((i) => ({
    id: i.id,
    name: i.name,
    Section: i.Section,
    isAvailable: i.isAvailable,
  }));

  // Clé stable basée sur (id, Section) de chaque item : force le remontage
  // du board quand un item change de section après un refresh serveur.
  const boardKey = boardItems
    .map((i) => `${i.id}:${i.Section ?? ""}`)
    .join("|");

  const unassignedCount = items.filter(
    (i) => !i.Section || i.Section === "",
  ).length;

  const base = `/business/workspace/${workspace.slug}/teams/${team.slug}/menu`;

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Catégories — {team.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            {menus.length} menu{menus.length > 1 ? "s" : ""} ·{" "}
            {boardSections.length} catégorie
            {boardSections.length > 1 ? "s" : ""} · {unassignedCount} plat
            {unassignedCount > 1 ? "s" : ""} non assigné
            {unassignedCount > 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`${base}/new`} className={buttonVariants({ size: "sm" })}>
            + Menu
          </Link>
          <Link
            href={base}
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Retour à la carte
          </Link>
        </div>
      </header>

      {menus.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Aucun menu</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-start gap-3 text-sm text-muted-foreground">
            <p>
              Créez d&apos;abord un menu (ex. « Carte du midi ») avant
              d&apos;ajouter des catégories.
            </p>
            <Link
              href={`${base}/new`}
              className={buttonVariants({ size: "sm" })}
            >
              + Menu
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Board unique : glissez les plats vers leur catégorie */}
          <section className="flex flex-col gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">
                Assigner les plats aux catégories
              </h2>
              <p className="text-xs text-muted-foreground">
                Glissez un plat depuis « Non assignés » vers une catégorie,
                ou d&apos;une catégorie à une autre.
              </p>
            </div>
            <MenuBoardDnd
              key={boardKey}
              teamId={team.id}
              sections={boardSections}
              items={boardItems}
            />
          </section>

          {/* Liste des menus + catégories pour édition/suppression */}
          <section className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold tracking-tight">
              Gérer les catégories
            </h2>
            {menus.map((menu) => {
              const newSectionHref = `${base}/sections/new?menuId=${menu.id}`;
              const editMenuHref = `${base}/${menu.id}/edit`;
              return (
                <div key={menu.id} className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold tracking-tight">
                        {menu.name}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {menu.sections.length} catégorie
                        {menu.sections.length > 1 ? "s" : ""}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <Link
                        href={newSectionHref}
                        className={buttonVariants({ size: "sm" })}
                      >
                        + Catégorie
                      </Link>
                      <Link
                        href={editMenuHref}
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        Éditer le menu
                      </Link>
                    </div>
                  </div>

                  {menu.sections.length === 0 ? (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">
                          Aucune catégorie
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="flex flex-col items-start gap-3 text-sm text-muted-foreground">
                        <p>
                          Ajoutez une catégorie (Entrées, Plats, Desserts…)
                          à ce menu.
                        </p>
                        <Link
                          href={newSectionHref}
                          className={buttonVariants({ size: "sm" })}
                        >
                          + Catégorie
                        </Link>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {menu.sections.map((section) => (
                        <MenuSectionRow
                          key={section.id}
                          workspaceSlug={workspace.slug}
                          teamSlug={team.slug}
                          menuId={menu.id}
                          id={section.id}
                          name={section.name}
                          description={section.description}
                          itemsCount={countBySection.get(section.name) ?? 0}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        </>
      )}
    </>
  );
}

export default function MenuCategoriesPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement des catégories…
          </div>
        }
      >
        <MenuCategoriesList params={params} />
      </Suspense>
    </main>
  );
}