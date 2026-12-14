/*
path :           app/(app)/business/workspace/[wslug]/page.tsx
tag :            ["workspace", "page", "detail", "crud", "tenant", "teams", "slug", "image"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page détail d'un Workspace. Fil d'Ariane, stats en cards,
                 grille de cartes colorées des teams (non archivées) avec
                 image/placeholder, actions par carte (détail / éditer),
                 liens vers création, édition du workspace et liste complète.
                 Tous les liens vers une team utilisent son slug.
flow:            WorkspaceDetailPage → <Suspense> → WorkspaceDetailContent
                 (await params { wslug } → connection() → workspace.findUnique
                 include teams (non archivées, avec imageUrl) → notFound() →
                 breadcrumb + stats + grille de cartes colorées + actions).
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/db", "@/components/ui/card", "@/components/ui/badge",
                  "@/components/ui/button"]
imports:         ["react", "next/server", "next/link", "next/navigation",
                  "@/lib/db", "@/components/ui/card", "@/components/ui/badge",
                  "@/components/ui/button"]
exports:         ["default WorkspaceDetailPage"]
useBy:           []

userStories:     ["*en tant que je veux consulter un workspace et voir ses équipes",
                  "*en tant que je veux accéder rapidement à la création d'une équipe"]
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

type PageProps = { params: Promise<{ wslug: string }> };

// Palette déterministe par team (stable SSR, pas de Math.random).
const TEAM_CARD_STYLES = [
  {
    card: "from-sky-50 to-sky-100/40 border-sky-200 dark:from-sky-950/40 dark:to-sky-900/20 dark:border-sky-800/60",
    accent: "bg-sky-500",
    chip: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    placeholder: "from-sky-200 to-sky-300 dark:from-sky-800 dark:to-sky-700",
  },
  {
    card: "from-emerald-50 to-emerald-100/40 border-emerald-200 dark:from-emerald-950/40 dark:to-emerald-900/20 dark:border-emerald-800/60",
    accent: "bg-emerald-500",
    chip: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    placeholder:
      "from-emerald-200 to-emerald-300 dark:from-emerald-800 dark:to-emerald-700",
  },
  {
    card: "from-violet-50 to-violet-100/40 border-violet-200 dark:from-violet-950/40 dark:to-violet-900/20 dark:border-violet-800/60",
    accent: "bg-violet-500",
    chip: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
    placeholder:
      "from-violet-200 to-violet-300 dark:from-violet-800 dark:to-violet-700",
  },
  {
    card: "from-amber-50 to-amber-100/40 border-amber-200 dark:from-amber-950/40 dark:to-amber-900/20 dark:border-amber-800/60",
    accent: "bg-amber-500",
    chip: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    placeholder:
      "from-amber-200 to-amber-300 dark:from-amber-800 dark:to-amber-700",
  },
  {
    card: "from-rose-50 to-rose-100/40 border-rose-200 dark:from-rose-950/40 dark:to-rose-900/20 dark:border-rose-800/60",
    accent: "bg-rose-500",
    chip: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
    placeholder:
      "from-rose-200 to-rose-300 dark:from-rose-800 dark:to-rose-700",
  },
  {
    card: "from-cyan-50 to-cyan-100/40 border-cyan-200 dark:from-cyan-950/40 dark:to-cyan-900/20 dark:border-cyan-800/60",
    accent: "bg-cyan-500",
    chip: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
    placeholder:
      "from-cyan-200 to-cyan-300 dark:from-cyan-800 dark:to-cyan-700",
  },
  {
    card: "from-fuchsia-50 to-fuchsia-100/40 border-fuchsia-200 dark:from-fuchsia-950/40 dark:to-fuchsia-900/20 dark:border-fuchsia-800/60",
    accent: "bg-fuchsia-500",
    chip: "bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300",
    placeholder:
      "from-fuchsia-200 to-fuchsia-300 dark:from-fuchsia-800 dark:to-fuchsia-700",
  },
  {
    card: "from-lime-50 to-lime-100/40 border-lime-200 dark:from-lime-950/40 dark:to-lime-900/20 dark:border-lime-800/60",
    accent: "bg-lime-500",
    chip: "bg-lime-500/10 text-lime-700 dark:text-lime-300",
    placeholder:
      "from-lime-200 to-lime-300 dark:from-lime-800 dark:to-lime-700",
  },
];

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function teamStyle(name: string, id: string) {
  return TEAM_CARD_STYLES[
    hashString(`${name}:${id}`) % TEAM_CARD_STYLES.length
  ];
}

async function WorkspaceDetailContent({ params }: PageProps) {
  const { wslug } = await params;
  await connection();

  const ws = await prisma.workspace.findUnique({
    where: { slug: wslug },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      status: true,
      createdAt: true,
      _count: { select: { teams: true, members: true, invitations: true } },
      teams: {
        where: { status: { not: "ARCHIVED" } },
        orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          imageUrl: true,
          status: true,
          _count: { select: { members: true } },
        },
      },
    },
  });
  if (!ws) notFound();

  const createdLabel = new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(ws.createdAt);

  return (
    <>
      {/* Fil d'Ariane */}
      <nav
        aria-label="Fil d'Ariane"
        className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
      >
        <Link
          href="/business"
          className="hover:text-foreground hover:underline"
        >
          Business
        </Link>
        <span aria-hidden>/</span>
        <Link
          href="/business/workspace"
          className="hover:text-foreground hover:underline"
        >
          Workspaces
        </Link>
        <span aria-hidden>/</span>
        <span className="font-medium text-foreground">{ws.name}</span>
      </nav>

      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {ws.name}
            </h1>
            <Badge variant="secondary">{ws.status}</Badge>
          </div>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            /{ws.slug} · créé le {createdLabel}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/business/workspace/${ws.slug}/teams/new`}
            className={buttonVariants({ size: "sm" })}
          >
            + Nouvelle équipe
          </Link>
          <Link
            href={`/business/workspace/${ws.slug}/edit`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Éditer
          </Link>
          <Link
            href={`/business/workspace/${ws.slug}/teams`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Toutes les équipes
          </Link>
        </div>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Équipes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums">{ws._count.teams}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Membres
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums">
              {ws._count.members}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Invitations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums">
              {ws._count.invitations}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Créé le
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-medium">{createdLabel}</p>
          </CardContent>
        </Card>
      </div>

      {/* Description */}
      {ws.description ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Description</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {ws.description}
          </CardContent>
        </Card>
      ) : null}

      {/* Équipes */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Équipes</h2>
            <p className="text-xs text-muted-foreground">
              {ws.teams.length} active{ws.teams.length > 1 ? "s" : ""} sur{" "}
              {ws._count.teams} au total
            </p>
          </div>
          <Link
            href={`/business/workspace/${ws.slug}/teams`}
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Gérer toutes les équipes →
          </Link>
        </div>

        {ws.teams.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Aucune équipe active</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-start gap-3 text-sm text-muted-foreground">
              <p>
                Créez votre première équipe pour organiser les membres de ce
                workspace.
              </p>
              <Link
                href={`/business/workspace/${ws.slug}/teams/new`}
                className={buttonVariants({ size: "sm" })}
              >
                + Nouvelle équipe
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ws.teams.map((team) => {
              const style = teamStyle(team.name, team.id);
              const detailHref = `/business/workspace/${ws.slug}/teams/${team.slug}`;
              const editHref = `/business/workspace/${ws.slug}/teams/${team.slug}/edit`;

              return (
                <div
                  key={team.id}
                  className={`group relative flex flex-col gap-3 overflow-hidden rounded-xl border bg-gradient-to-br p-4 transition-all hover:-translate-y-0.5 hover:shadow-md ${style.card}`}
                >
                  <span
                    aria-hidden
                    className={`absolute inset-y-0 left-0 w-1 ${style.accent}`}
                  />

                  <div className="flex items-start gap-3">
                    {/* Image ou placeholder cliquable */}
                    <Link
                      href={detailHref}
                      className="shrink-0"
                      aria-label={`Voir ${team.name}`}
                    >
                      {team.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={team.imageUrl}
                          alt={team.name}
                          className="h-16 w-16 rounded-lg object-cover ring-1 ring-black/5 transition group-hover:ring-2 group-hover:ring-foreground/20"
                        />
                      ) : (
                        <div
                          className={`flex h-16 w-16 items-center justify-center rounded-lg bg-gradient-to-br text-xs font-medium text-white/80 transition group-hover:brightness-105 ${style.placeholder}`}
                          aria-hidden
                        >
                          {team.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate text-base font-semibold">
                            <Link
                              href={detailHref}
                              className="hover:underline"
                            >
                              {team.name}
                            </Link>
                          </h3>
                          <p className="font-mono text-xs text-muted-foreground">
                            /{team.slug}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${style.chip}`}
                        >
                          {team.status}
                        </span>
                      </div>

                      {team.description ? (
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                          {team.description}
                        </p>
                      ) : (
                        <p className="mt-1 text-xs italic text-muted-foreground/70">
                          Pas de description
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-auto flex items-center justify-between gap-2 text-xs">
                    <span className="text-muted-foreground">
                      {team._count.members} membre
                      {team._count.members > 1 ? "s" : ""}
                    </span>
                    <div className="flex gap-1.5">
                      <Link
                        href={editHref}
                        className={buttonVariants({
                          variant: "ghost",
                          size: "sm",
                        })}
                      >
                        Éditer
                      </Link>
                      <Link
                        href={detailHref}
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        Voir →
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Footer retour */}
      <div className="flex justify-start">
        <Link
          href="/business/workspace"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          ← Retour aux workspaces
        </Link>
      </div>
    </>
  );
}

export default function WorkspaceDetailPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement du workspace…
          </div>
        }
      >
        <WorkspaceDetailContent params={params} />
      </Suspense>
    </main>
  );
}