/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/page.tsx
tag :            ["team", "page", "detail", "crud", "workspace", "menu",
                  "category", "section"]
projectId:       <UltimateBaseApp>
type :           page
generic:         false

role:            Page détail d'une Team (restaurant). Affiche un hero
                 gradient (icône + nom + badge + description + actions),
                 une section « Menus » (CRUD complet via TeamMenusSection),
                 puis un browser à deux colonnes : catégories à gauche
                 (triées par displayOrder), grille de plats à droite.
                 MenuCategoryBrowser client, useState. Le rendu est isolé
                 dans un <Suspense> avec un skeleton dédié pour respecter
                 les Cache Components de Next.js 16 (connection() est une
                 donnée runtime).
                 Depuis cette version :
                 - plus de rangée de cartes stats (Membres / Menus /
                   Sections / Plats) ni de ligne « Ordre d'affichage » ;
                 - section « Menus » (TeamMenusSection) avec CRUD complet
                   (créer / éditer / supprimer / sélectionner un menu) ;
                 - le browser n'est rendu que s'il y a au moins un menu.

flow:            TeamDetailPage → <Suspense> → TeamDetailContent
                 (await params { wslug, tslug } → connection() →
                 workspace.findUnique by slug → team.findFirst by
                 { workspaceId, slug } → menu.findMany with sections +
                 menuItem.findMany → notFound() → tri sections + items →
                 breadcrumb + hero + TeamMenusSection + (empty items
                 state ou MenuCategoryBrowser)).

ecosystem:       Team = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/page.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-menus-section.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-layout-content.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-tabs.tsx",
                 ]
relatedFiles:    ["@/lib/db", "@/components/ui/card", "@/components/ui/badge",
                  "@/components/ui/button",
                  "@/components/menu/MenuCategoryBrowser",
                  "@/app/actions/menu/softDeleteMenu"]
imports:         ["react", "next/server", "next/link", "next/navigation",
                  "lucide-react", "@/lib/db", "@/lib/utils",
                  "@/components/ui/card", "@/components/ui/badge",
                  "@/components/ui/button",
                  "@/components/menu/MenuCategoryBrowser",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-menus-section"]
exports:         ["default TeamDetailPage"]
useBy:           []

userStories:     ["*en tant que je veux consulter une équipe",
                  "*en tant que je veux voir et gérer les menus de la team",
                  "*en tant que je veux parcourir la carte par catégorie",
                  "*en tant que je veux que les catégories et les plats soient triés par ordre d'affichage"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/

import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChefHat, Pencil, Plus, Sparkles } from "lucide-react";
import { prisma } from "@/lib/db";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  MenuCategoryBrowser,
  type BrowserSection,
  type BrowserItem,
} from "@/components/menu/MenuCategoryBrowser";
import {
  TeamMenusSection,
  type MenuSummary,
} from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-menus-section";

type PageProps = {
  params: Promise<{ wslug: string; tslug: string }>;
};

const UNCATEGORIZED_KEY = "__uncategorized__";

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

// ─────────────────────────────────────────────────────────────────────────────
// Skeleton
// ─────────────────────────────────────────────────────────────────────────────

function TeamDetailSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <div className="h-40 animate-pulse rounded-2xl bg-muted/50" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="h-32 animate-pulse rounded-xl bg-muted/50" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-xl bg-muted/50" />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Content
// ─────────────────────────────────────────────────────────────────────────────

async function TeamDetailContent({ params }: PageProps) {
  const { wslug, tslug } = await params;
  await connection();

  const workspace = await prisma.workspace.findUnique({
    where: { slug: wslug },
    select: { id: true, slug: true, name: true },
  });
  if (!workspace) notFound();

  const team = await prisma.team.findFirst({
    where: { workspaceId: workspace.id, slug: tslug },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      status: true,
    },
  });
  if (!team) notFound();

  const menus = await prisma.menu.findMany({
    where: { teamId: team.id, status: { not: "ARCHIVED" } },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    include: {
      sections: {
        where: { status: { not: "ARCHIVED" } },
        orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
        select: {
          id: true,
          name: true,
          description: true,
          displayOrder: true,
        },
      },
    },
  });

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
      displayOrder: true,
    },
  });

  // ── Résumé des menus pour TeamMenusSection ──
  const menusSummary: MenuSummary[] = menus.map((m) => {
    const sectionNames = new Set(m.sections.map((s) => s.name));
    const itemCount = items.filter(
      (i) => i.Section && sectionNames.has(i.Section),
    ).length;
    return {
      id: m.id,
      name: m.name,
      description: m.description,
      status: m.status as "ACTIVE" | "INACTIVE" | "ARCHIVED",
      sectionCount: m.sections.length,
      itemCount,
    };
  });

  // ── Browser : sections + items fusionnés (comme avant) ──
  const sectionsByName = new Map<string, BrowserSection>();
  for (const menu of menus) {
    for (const s of menu.sections) {
      if (!sectionsByName.has(s.name)) {
        sectionsByName.set(s.name, {
          id: s.id,
          name: s.name,
          description: s.description,
          displayOrder: s.displayOrder,
        });
      }
    }
  }
  const browserSections = Array.from(sectionsByName.values()).sort(
    (a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name),
  );

  const sectionByNormalized = new Map<string, string>();
  for (const s of browserSections) {
    sectionByNormalized.set(normalize(s.name), s.name);
  }

  const itemsBySection: Record<string, BrowserItem[]> = {};
  for (const s of browserSections) itemsBySection[s.name] = [];
  itemsBySection[UNCATEGORIZED_KEY] = [];

  for (const item of items) {
    const norm = normalize(item.Section ?? "");
    const target =
      norm === ""
        ? UNCATEGORIZED_KEY
        : (sectionByNormalized.get(norm) ?? UNCATEGORIZED_KEY);
    itemsBySection[target].push({
      id: item.id,
      name: item.name,
      description: item.description,
      imageUrl: item.imageUrl,
      isVegetarian: item.isVegetarian,
      isVegan: item.isVegan,
      isSpicy: item.isSpicy,
      isGlutenFree: item.isGlutenFree,
      isAvailable: item.isAvailable,
      displayOrder: item.displayOrder,
    });
  }

  for (const key of Object.keys(itemsBySection)) {
    itemsBySection[key].sort(
      (a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name),
    );
  }

  const menuCount = menus.length;
  const itemCount = items.length;

  const base = `/business/workspace/${workspace.slug}/teams/${team.slug}`;
  const workspaceBase = `/business/workspace/${workspace.slug}`;

  return (
    <div className="flex flex-col gap-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Fil d'Ariane"
        className="flex items-center gap-2 text-sm text-muted-foreground"
      >
        <Link
          href="/business/workspace"
          className="transition-colors hover:text-foreground"
        >
          Workspaces
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={workspaceBase}
          className="transition-colors hover:text-foreground"
        >
          {workspace.name ?? workspace.slug}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-foreground">{team.name}</span>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/5 via-background to-primary/10 p-6 shadow-sm sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-md">
              <ChefHat className="h-7 w-7" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">
                  {team.name}
                </h1>
                <Badge variant="secondary" className="shrink-0">
                  {team.status}
                </Badge>
              </div>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                /{workspace.slug}/{team.slug}
              </p>
              {team.description ? (
                <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
                  {team.description}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
            <Link
              href={`${base}/menu`}
              className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
            >
              <Sparkles className="h-4 w-4" />
              Gérer la carte
            </Link>
            <Link
              href={`${base}/edit`}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "gap-1.5",
              )}
            >
              <Pencil className="h-4 w-4" />
              Éditer
            </Link>
            <Link
              href={`${workspaceBase}/teams`}
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "gap-1.5",
              )}
            >
              <ArrowLeft className="h-4 w-4" />
              Retour
            </Link>
          </div>
        </div>
      </section>

      {/* NOUVEAU : section Menus (CRUD) */}
      <TeamMenusSection
        workspaceSlug={workspace.slug}
        teamSlug={team.slug}
        menus={menusSummary}
      />

      {/* Browser (sections + plats) — uniquement s'il y a des menus */}
      {menuCount > 0 ? (
        itemCount === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <ChefHat className="h-8 w-8 text-muted-foreground" />
              </div>
              <div className="flex flex-col gap-1">
                <CardTitle className="text-base">Aucun plat</CardTitle>
                <p className="max-w-md text-sm text-muted-foreground">
                  Cette carte ne contient encore aucun plat.
                </p>
              </div>
              <Link
                href={`${base}/menu`}
                className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
              >
                <Plus className="h-4 w-4" />
                Gérer la carte
              </Link>
            </CardContent>
          </Card>
        ) : (
          <section aria-label="Carte du restaurant">
            <MenuCategoryBrowser
              sections={browserSections}
              itemsBySection={itemsBySection}
              uncategorizedKey={UNCATEGORIZED_KEY}
              uncategorizedLabel="Sans catégorie"
            />
          </section>
        )
      ) : null}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────

export default function TeamDetailPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col px-4 py-10 sm:px-6 lg:px-8">
      <Suspense fallback={<TeamDetailSkeleton />}>
        <TeamDetailContent params={params} />
      </Suspense>
    </main>
  );
}
