/*
path :           app/(app)/scrum/projects/[projectId]/project-detail-content.tsx
tag :            ["scrum", "projects", "detail", "hub", "server",
                  "crud", "dnd", "colors", "fusion"]
projectId:       <UltimateBaseApp>
type :           component
generic:         false

role:            Contenu de la page hub d'un projet Scrum. Server
                 Component async : await params, charge l'arbre via
                 loadScrumTree, affiche le résumé du projet
                 (ProjectSummaryCard — sans la grille de compteurs,
                 déplacée ici) ET les liens vers les 8 boards DANS UN
                 WRAPPER COMMUN coloré. Depuis cette version : les 6
                 compteurs (Features, Personas, Epics, US, Tasks, Sprints)
                 sont FUSIONNÉS avec les cartes de boards correspondantes —
                 chaque carte affiche label + compteur + description et
                 est entièrement cliquable vers son board. Les 2 cartes
                 restantes (DnD, JSON) sont séparées mais sur le même
                 pattern. Chaque carte porte une couleur d'accent
                 (Features=blue, Personas=violet, Epics=amber,
                 User Stories=emerald, Tasks=cyan, Sprints=rose,
                 DnD=orange, JSON=zinc). Si l'arbre est absent, affiche
                 un état vide avec retour à la liste. Mobile first,
                 responsive, accessible.

flow:            ProjectDetailContent({ params }) → await params → await
                 loadScrumTree(projectId) → si null : NotFoundState →
                 sinon : header (nom + clé + méthodologie + visibilité +
                 Éditer + Supprimer) + wrapper commun coloré qui contient
                 ProjectSummaryCard + grille des 6 boards compteurs
                 fusionnés + grille des 2 boards outils (DnD, JSON).

ecosystem:       Scrum = [
                   "@/app/(app)/scrum/actions/dnd.ts",
                   "@/app/(app)/scrum/actions/epic.ts",
                   "@/app/(app)/scrum/actions/feature.ts",
                   "@/app/(app)/scrum/actions/persona.ts",
                   "@/app/(app)/scrum/actions/project.ts",
                   "@/app/(app)/scrum/actions/sprint.ts",
                   "@/app/(app)/scrum/actions/task.ts",
                   "@/app/(app)/scrum/actions/us.ts",
                   "@/app/(app)/scrum/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/dnd/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/edit/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/epics/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/features/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/personas/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/project-detail-content.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/sprints/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/tasks/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/us/page.tsx",
                   "@/app/(app)/scrum/projects/new/page.tsx",
                   "@/app/(app)/scrum/projects/page.tsx",
                   "@/components/scrum/DeleteProjectButton.tsx",
                   "@/components/scrum/DndBoard.tsx",
                   "@/components/scrum/EpicBoard.tsx",
                   "@/components/scrum/FeatureBoard.tsx",
                   "@/components/scrum/JsonEditor.tsx",
                   "@/components/scrum/PersonaBoard.tsx",
                   "@/components/scrum/ProjectDndBoards.tsx",
                   "@/components/scrum/ProjectForm.tsx",
                   "@/components/scrum/ProjectSummaryCard.tsx",
                   "@/components/scrum/SprintBoard.tsx",
                   "@/components/scrum/TaskBoard.tsx",
                   "@/components/scrum/UserStoryBoard.tsx",
                   "@/lib/scrum/access.ts",
                   "@/lib/scrum/defaults.ts",
                   "@/lib/scrum/json-io.ts",
                   "@/lib/scrum/mutations.ts",
                   "@/lib/scrum/queries.ts",
                   "@/lib/scrum/schema.ts",
                   "@/lib/scrum/types.ts",
                 ]
relatedFiles:    ["@/lib/scrum/queries.ts",
                  "@/app/(app)/scrum/components/ProjectSummaryCard.tsx",
                  "@/app/(app)/scrum/components/DeleteProjectButton.tsx",
                  "@/app/(app)/scrum/projects/[projectId]/page.tsx",
                  "@/app/(app)/scrum/projects/[projectId]/dnd/page.tsx",
                  "@/app/(app)/scrum/projects/[projectId]/edit/page.tsx"]
imports:         ["next/link", "lucide-react", "@/lib/scrum/queries",
                  "@/lib/utils",
                  "@/app/(app)/scrum/components/ProjectSummaryCard",
                  "@/app/(app)/scrum/components/DeleteProjectButton",
                  "@/components/ui/badge", "@/components/ui/button",
                  "@/components/ui/card"]
exports:         ["ProjectDetailContent"]
useBy:           ["@/app/(app)/scrum/projects/[projectId]/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir le résumé d'un projet et accéder à ses boards",
                  "*en tant qu'utilisateur je veux éditer ou supprimer un projet",
                  "*en tant qu'utilisateur je veux accéder au glisser-déposer depuis le projet",
                  "*en tant qu'utilisateur je veux que les compteurs soient fusionnés avec les cartes de boards cliquables"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/
import Link from "next/link";
import {
  ArrowLeft,
  CalendarRange,
  ClipboardList,
  FileJson,
  Kanban,
  Layers,
  ListTodo,
  Pencil,
  Target,
  UserRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { loadScrumTree } from "@/lib/scrum/queries";
import { ProjectSummaryCard } from "@/app/(app)/scrum/components/ProjectSummaryCard";
import { DeleteProjectButton } from "@/app/(app)/scrum/components/DeleteProjectButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

type BoardAccent = {
  bg: string;
  text: string;
  ring: string;
  hover: string;
  bar: string;
};

const BOARD_ACCENTS: Record<string, BoardAccent> = {
  features: {
    bg: "bg-blue-500/10",
    text: "text-blue-600 dark:text-blue-400",
    ring: "border-blue-500/20",
    hover: "hover:border-blue-500/40 hover:bg-blue-500/[0.04]",
    bar: "bg-blue-500",
  },
  personas: {
    bg: "bg-violet-500/10",
    text: "text-violet-600 dark:text-violet-400",
    ring: "border-violet-500/20",
    hover: "hover:border-violet-500/40 hover:bg-violet-500/[0.04]",
    bar: "bg-violet-500",
  },
  epics: {
    bg: "bg-amber-500/10",
    text: "text-amber-600 dark:text-amber-400",
    ring: "border-amber-500/20",
    hover: "hover:border-amber-500/40 hover:bg-amber-500/[0.04]",
    bar: "bg-amber-500",
  },
  us: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-600 dark:text-emerald-400",
    ring: "border-emerald-500/20",
    hover: "hover:border-emerald-500/40 hover:bg-emerald-500/[0.04]",
    bar: "bg-emerald-500",
  },
  tasks: {
    bg: "bg-cyan-500/10",
    text: "text-cyan-600 dark:text-cyan-400",
    ring: "border-cyan-500/20",
    hover: "hover:border-cyan-500/40 hover:bg-cyan-500/[0.04]",
    bar: "bg-cyan-500",
  },
  sprints: {
    bg: "bg-rose-500/10",
    text: "text-rose-600 dark:text-rose-400",
    ring: "border-rose-500/20",
    hover: "hover:border-rose-500/40 hover:bg-rose-500/[0.04]",
    bar: "bg-rose-500",
  },
  dnd: {
    bg: "bg-orange-500/10",
    text: "text-orange-600 dark:text-orange-400",
    ring: "border-orange-500/20",
    hover: "hover:border-orange-500/40 hover:bg-orange-500/[0.04]",
    bar: "bg-orange-500",
  },
  json: {
    bg: "bg-zinc-500/10",
    text: "text-zinc-600 dark:text-zinc-400",
    ring: "border-zinc-500/20",
    hover: "hover:border-zinc-500/40 hover:bg-zinc-500/[0.04]",
    bar: "bg-zinc-500",
  },
};

type CountedBoard = {
  id: string;
  label: string;
  description: string;
  href: string;
  icon: LucideIcon;
  count: number;
  accent: BoardAccent;
};

type ToolBoard = {
  id: string;
  label: string;
  description: string;
  href: string;
  icon: LucideIcon;
  accent: BoardAccent;
};

function countedBoardsFor(
  projectId: string,
  counts: {
    features: number;
    personas: number;
    epics: number;
    userStories: number;
    tasks: number;
    sprints: number;
  },
): CountedBoard[] {
  return [
    {
      id: "features",
      label: "Features",
      description: "Découper le périmètre fonctionnel.",
      href: `/scrum/projects/${projectId}/features`,
      icon: Layers,
      count: counts.features,
      accent: BOARD_ACCENTS.features,
    },
    {
      id: "personas",
      label: "Personas",
      description: "Décrire les utilisateurs cibles.",
      href: `/scrum/projects/${projectId}/personas`,
      icon: UserRound,
      count: counts.personas,
      accent: BOARD_ACCENTS.personas,
    },
    {
      id: "epics",
      label: "Epics",
      description: "Regrouper les US en epics.",
      href: `/scrum/projects/${projectId}/epics`,
      icon: Target,
      count: counts.epics,
      accent: BOARD_ACCENTS.epics,
    },
    {
      id: "us",
      label: "User Stories",
      description: "Rédiger et estimer les US.",
      href: `/scrum/projects/${projectId}/us`,
      icon: ListTodo,
      count: counts.userStories,
      accent: BOARD_ACCENTS.us,
    },
    {
      id: "tasks",
      label: "Tasks",
      description: "Décomposer les US en tâches.",
      href: `/scrum/projects/${projectId}/tasks`,
      icon: ClipboardList,
      count: counts.tasks,
      accent: BOARD_ACCENTS.tasks,
    },
    {
      id: "sprints",
      label: "Sprints",
      description: "Planifier les itérations.",
      href: `/scrum/projects/${projectId}/sprints`,
      icon: CalendarRange,
      count: counts.sprints,
      accent: BOARD_ACCENTS.sprints,
    },
  ];
}

function toolBoardsFor(projectId: string): ToolBoard[] {
  return [
    {
      id: "dnd",
      label: "Glisser-déposer",
      description: "Rattacher tâches, US, epics et sprints.",
      href: `/scrum/projects/${projectId}/dnd`,
      icon: Kanban,
      accent: BOARD_ACCENTS.dnd,
    },
    {
      id: "json",
      label: "Import / export JSON",
      description: "Exporter le projet, éditer ou importer des items en JSON.",
      href: `/scrum/projects/${projectId}/json`,
      icon: FileJson,
      accent: BOARD_ACCENTS.json,
    },
  ];
}

export async function ProjectDetailContent({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const tree = await loadScrumTree(projectId);

  if (!tree) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-12 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          Projet introuvable
        </h1>
        <p className="text-sm text-muted-foreground">
          Ce projet n&apos;existe pas ou a été supprimé.
        </p>
        <Button
          nativeButton={false}
          variant="outline"
          className="w-fit"
          render={<Link href="/scrum/projects" />}
        >
          <ArrowLeft className="size-4" aria-hidden />
          Retour aux projets
        </Button>
      </div>
    );
  }

  const project = tree.project;
  const counts = {
    features: tree.features.length,
    personas: tree.personas.length,
    epics: tree.epics.length,
    userStories: tree.userStories.length,
    tasks: tree.tasks.length,
    sprints: tree.sprints.length,
  };
  const countedBoards = countedBoardsFor(projectId, counts);
  const toolBoards = toolBoardsFor(projectId);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* ── En-tête de page ── */}
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-2">
          <Button
            nativeButton={false}
            variant="ghost"
            size="sm"
            className="w-fit"
            render={<Link href="/scrum/projects" />}
          >
            <ArrowLeft className="size-4" aria-hidden />
            Projets
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {project.name}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Badge
              variant="outline"
              className="border-blue-500/30 bg-blue-500/10 font-mono uppercase text-blue-700 dark:text-blue-300"
            >
              {project.key}
            </Badge>
            <span className="inline-flex items-center gap-1 rounded-md bg-blue-500/10 px-1.5 py-0.5 text-blue-700 dark:text-blue-300">
              {project.methodology}
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 rounded-md bg-violet-500/10 px-1.5 py-0.5 text-violet-700 dark:text-violet-300">
              {project.visibility}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            nativeButton={false}
            variant="outline"
            render={<Link href={`/scrum/projects/${projectId}/edit`} />}
          >
            <Pencil className="size-4" aria-hidden />
            Éditer
          </Button>
          <DeleteProjectButton scrumId={projectId} projectName={project.name} />
        </div>
      </header>

      {/* ── Wrapper commun : résumé + boards fusionnés ── */}
      <Card className="overflow-hidden border-border/60 shadow-sm">
        <div className="flex flex-col gap-6 p-4 sm:p-6">
          {/* Résumé coloré (sans compteurs — fusionnés plus bas) */}
          <ProjectSummaryCard
            project={{
              id: project.id,
              name: project.name,
              key: project.key,
              description: project.description,
              status: project.status,
              methodology: project.methodology,
              visibility: project.visibility,
              progressPercent: project.progressPercent,
              counts,
              startDate: project.startDate,
              targetDate: project.targetDate,
              updatedAt: project.updatedAt,
            }}
            className="border-border/60 bg-card/60"
          />

          <div className="h-px w-full bg-border/60" aria-hidden />

          {/* Boards fusionnés : 6 compteurs + 2 outils */}
          <section
            aria-labelledby="boards-title"
            className="flex flex-col gap-3"
          >
            <div className="flex items-center gap-2">
              <span
                className="h-5 w-1 rounded-full bg-gradient-to-b from-blue-500 via-violet-500 to-emerald-500"
                aria-hidden
              />
              <h2
                id="boards-title"
                className="text-lg font-semibold tracking-tight"
              >
                Boards du projet
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {/* 6 cartes compteurs fusionnées, entièrement cliquables */}
              {countedBoards.map((board) => {
                const Icon = board.icon;
                return (
                  <Link
                    key={board.id}
                    href={board.href}
                    aria-label={`Ouvrir ${board.label} (${board.count})`}
                    className={cn(
                      "group relative flex h-full flex-col gap-3 overflow-hidden rounded-xl border bg-card p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      board.accent.ring,
                      board.accent.hover,
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-0 top-0 h-0.5",
                        board.accent.bar,
                      )}
                    />
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-md",
                            board.accent.bg,
                            board.accent.text,
                          )}
                        >
                          <Icon className="size-4" aria-hidden />
                        </span>
                        <span className="truncate text-sm font-semibold">
                          {board.label}
                        </span>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-md px-2 py-0.5 text-sm font-bold tabular-nums",
                          board.accent.bg,
                          board.accent.text,
                        )}
                      >
                        {board.count}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {board.description}
                    </p>
                    <span
                      className={cn(
                        "mt-auto inline-flex items-center gap-1 text-xs font-medium",
                        board.accent.text,
                      )}
                    >
                      Ouvrir →
                    </span>
                  </Link>
                );
              })}

              {/* 2 cartes outils (sans compteur) */}
              {toolBoards.map((board) => {
                const Icon = board.icon;
                return (
                  <Link
                    key={board.id}
                    href={board.href}
                    aria-label={`Ouvrir ${board.label}`}
                    className={cn(
                      "group relative flex h-full flex-col gap-3 overflow-hidden rounded-xl border bg-card p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      board.accent.ring,
                      board.accent.hover,
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-0 top-0 h-0.5",
                        board.accent.bar,
                      )}
                    />
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-md",
                          board.accent.bg,
                          board.accent.text,
                        )}
                      >
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <span className="truncate text-sm font-semibold">
                        {board.label}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {board.description}
                    </p>
                    <span
                      className={cn(
                        "mt-auto inline-flex items-center gap-1 text-xs font-medium",
                        board.accent.text,
                      )}
                    >
                      Ouvrir →
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </Card>
    </div>
  );
}
