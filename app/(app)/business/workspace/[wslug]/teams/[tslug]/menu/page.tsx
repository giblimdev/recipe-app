/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/page.tsx
tag :            ["menu", "page", "list", "crud", "workspace", "team",
                  "category", "uber-eats"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Carte d'un restaurant, style Uber Eats. Header dégradé
                 orange→rouge, tabs de catégories (ancres), sections
                 colorées (orange/rouge/ambre/rose), plats en lignes
                 compactes (MenuItemRow). Seuls les plats isAvailable =
                 true sont affichés ici ; les ruptures sont visibles sur
                 /menu/items.
flow:            MenuPage → <Suspense> → MenuList
                 (await params { wslug, tslug } → connection() →
                 workspace.findUnique by slug → team.findFirst by
                 { workspaceId, slug } → menu.findMany with sections +
                 menuItem.findMany({ isAvailable: true }) → notFound() →
                 jointure itemsBySection → MenuItemRow[] + section
                 virtuelle « Non assignés »).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db", "@/components/menu/MenuItemRow",
                  "@/components/ui/button", "@/components/ui/card"]
imports:         ["react", "next/server", "next/link", "next/navigation",
                  "@/lib/db", "@/components/ui/button", "@/components/ui/card",
                  "@/components/menu/MenuItemRow"]
exports:         ["default MenuPage"]
useBy:           []

userStories:     ["*en tant que je veux consulter la carte d'un restaurant",
                  "*en tant que je veux voir les plats par catégorie, style Uber Eats",
                  "*en tant que je veux naviguer rapidement entre les catégories"]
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
import { MenuItemRow } from "@/components/menu/MenuItemRow";

type PageProps = {
  params: Promise<{ wslug: string; tslug: string }>;
};

// Palette orange/rouge pour les sections (déterministe).
const SECTION_STYLES = [
  {
    card: "from-orange-50 to-orange-100/40 border-orange-200 dark:from-orange-950/40 dark:to-orange-900/20 dark:border-orange-800/60",
    accent: "bg-orange-500",
    title: "text-orange-700 dark:text-orange-300",
    chip: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
  },
  {
    card: "from-red-50 to-red-100/40 border-red-200 dark:from-red-950/40 dark:to-red-900/20 dark:border-red-800/60",
    accent: "bg-red-500",
    title: "text-red-700 dark:text-red-300",
    chip: "bg-red-500/10 text-red-700 dark:text-red-300",
  },
  {
    card: "from-amber-50 to-amber-100/40 border-amber-200 dark:from-amber-950/40 dark:to-amber-900/20 dark:border-amber-800/60",
    accent: "bg-amber-500",
    title: "text-amber-700 dark:text-amber-300",
    chip: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  {
    card: "from-rose-50 to-rose-100/40 border-rose-200 dark:from-rose-950/40 dark:to-rose-900/20 dark:border-rose-800/60",
    accent: "bg-rose-500",
    title: "text-rose-700 dark:text-rose-300",
    chip: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
];

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function sectionStyle(name: string) {
  return SECTION_STYLES[hashString(name) % SECTION_STYLES.length];
}

function slugifyAnchor(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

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

  // 2) Les items du restaurant — uniquement les disponibles
  const items = await prisma.menuItem.findMany({
    where: { teamId: team.id, isAvailable: true },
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
    const key = item.Section ?? "";
    const list = itemsBySection.get(key) ?? [];
    list.push(item);
    itemsBySection.set(key, list);
  }

  const unassigned = itemsBySection.get("") ?? [];

  const base = `/business/workspace/${workspace.slug}/teams/${team.slug}/menu`;
  const newItemHref = `${base}/items/new`;
  const allItemsHref = `${base}/items`;
  const categoriesHref = `${base}/categories`;
  const importHref = `${base}/import`;

  const totalSections = menus.reduce((acc, m) => acc + m.sections.length, 0);

  // Catégories effectives (celles qui ont au moins un plat disponible)
  const visibleSections = menus.flatMap((menu) =>
    menu.sections
      .filter((section) => (itemsBySection.get(section.name) ?? []).length > 0)
      .map((section) => ({ menuName: menu.name, section })),
  );

  return (
    <>
      {/* Header dégradé orange → rouge */}
      <header className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-red-600 p-6 text-white shadow-lg sm:p-8">
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {team.name}
            </h1>
            <p className="mt-1 text-sm text-white/80">
              {items.length} plat{items.length > 1 ? "s" : ""}
              {totalSections > 0
                ? ` · ${totalSections} catégorie${totalSections > 1 ? "s" : ""}`
                : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={newItemHref}
              className="inline-flex h-9 items-center rounded-md bg-white px-3 text-sm font-medium text-orange-700 shadow-sm transition hover:bg-white/90"
            >
              + Plat
            </Link>
            <Link
              href={allItemsHref}
              className="inline-flex h-9 items-center rounded-md bg-white/15 px-3 text-sm font-medium text-white backdrop-blur transition hover:bg-white/25"
            >
              Tous les plats
            </Link>
            <Link
              href={categoriesHref}
              className="inline-flex h-9 items-center rounded-md bg-white/15 px-3 text-sm font-medium text-white backdrop-blur transition hover:bg-white/25"
            >
              Catégories
            </Link>
            <Link
              href={importHref}
              className="inline-flex h-9 items-center rounded-md bg-white/15 px-3 text-sm font-medium text-white backdrop-blur transition hover:bg-white/25"
            >
              JSON
            </Link>
          </div>
        </div>
        {/* Décor */}
        <div
          aria-hidden
          className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden
          className="absolute -bottom-10 right-20 h-32 w-32 rounded-full bg-red-400/20 blur-2xl"
        />
      </header>

      {/* Tabs de catégories (ancres) */}
      {visibleSections.length > 0 ? (
        <nav
          aria-label="Catégories"
          className="flex flex-wrap gap-1.5 rounded-xl border bg-muted/30 p-2"
        >
          {visibleSections.map(({ section }) => {
            const anchor = slugifyAnchor(section.name);
            return (
              <a
                key={section.id}
                href={`#${anchor}`}
                className="inline-flex h-8 items-center rounded-full bg-background px-3 text-xs font-medium text-muted-foreground transition hover:bg-orange-500 hover:text-white"
              >
                {section.name}
              </a>
            );
          })}
          {unassigned.length > 0 ? (
            <a
              href="#non-assignes"
              className="inline-flex h-8 items-center rounded-full bg-background px-3 text-xs font-medium text-muted-foreground transition hover:bg-orange-500 hover:text-white"
            >
              Non assignés
            </a>
          ) : null}
        </nav>
      ) : null}

      {items.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Aucun plat</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-start gap-3 text-sm text-muted-foreground">
            <p>Ajoutez votre premier plat à la carte.</p>
            <div className="flex flex-wrap gap-2">
              <Link
                href={newItemHref}
                className={buttonVariants({ size: "sm" })}
              >
                + Plat
              </Link>
              <Link
                href={importHref}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Importer depuis un JSON
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {menus.map((menu) => {
            if (menu.sections.length === 0) return null;
            return (
              <section key={menu.id} className="flex flex-col gap-3">
                <div>
                  <h2 className="text-lg font-semibold tracking-tight">
                    {menu.name}
                  </h2>
                </div>
                <div className="flex flex-col gap-3">
                  {menu.sections.map((section) => {
                    const sectionItems = itemsBySection.get(section.name) ?? [];
                    if (sectionItems.length === 0) return null;
                    const style = sectionStyle(section.name);
                    const anchor = slugifyAnchor(section.name);
                    return (
                      <div
                        key={section.id}
                        id={anchor}
                        className={`flex flex-col gap-3 rounded-2xl border bg-gradient-to-br p-4 ${style.card}`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className={`text-base font-bold ${style.title}`}>
                              {section.name}
                            </h3>
                            {section.description ? (
                              <p className="text-xs text-muted-foreground">
                                {section.description}
                              </p>
                            ) : null}
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${style.chip}`}
                          >
                            {sectionItems.length} plat
                            {sectionItems.length > 1 ? "s" : ""}
                          </span>
                        </div>
                        <div className="flex flex-col gap-2">
                          {sectionItems.map((item) => (
                            <MenuItemRow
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
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {unassigned.length > 0 ? (
            <section
              id="non-assignes"
              className="flex flex-col gap-3 rounded-2xl border border-dashed bg-muted/20 p-4"
            >
              <div>
                <h2 className="text-lg font-semibold tracking-tight">
                  Non assignés
                </h2>
                <p className="text-xs text-muted-foreground">
                  Plats sans catégorie. Assignez-leur une catégorie depuis
                  l&apos;édition du plat ou le board des catégories.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                {unassigned.map((item) => (
                  <MenuItemRow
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
            </section>
          ) : null}
        </>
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