/*
path :           components/scrum/ProjectSummaryCard.tsx
tag :            ["scrum", "project", "card", "summary", "presentation",
                  "responsive", "design-system", "colors"]
projectId:       <UltimateBaseApp>
type :           component
generic:         true

role:            Carte résumé d'un projet Scrum, présentationnelle pure,
                 refondue avec une palette de couleurs par statut.
                 Depuis cette version : la grille de compteurs (Features,
                 Personas, Epics, US, Tasks, Sprints) a été RETIRÉE —
                 elle migre dans project-detail-content.tsx où chaque
                 compteur est fusionné avec sa carte de board cliquable
                 (label + compteur + description + lien). Cette carte
                 affiche donc : nom, clé, statut (badge + bande latérale),
                 méthodologie, visibilité, progression colorée, dates.
                 Composant Server Component (aucun état, aucun effet,
                 aucun fetch) : il reçoit un objet ProjectSummary typé en
                 prop. Le prop counts reste dans le type pour compatibilité
                 avec l'appelant mais n'est plus rendu. Mobile first,
                 responsive, accessible (aria-label sur la carte, statut
                 en texte, contrastes respectés).
 
flow:            ProjectSummaryCard({ project, className? }) → rendu de
                 l'en-tête (bande colorée + nom + clé + badge statut) →
                 grille de méta (méthodologie, visibilité) → barre de
                 progression colorée → footer dates. Aucun appel externe.

ecosystem:       Scrum = [
                   "@/app/(app)/scrum/projects/[projectId]/project-detail-content.tsx",
                   "@/components/scrum/ProjectSummaryCard.tsx",
                   "@/data/nav.json",
                   "@/data/nav.ts",
                   "@/lib/scrum/types.ts",
                 ]
relatedFiles:    ["@/app/(app)/scrum/projects/[projectId]/project-detail-content.tsx",
                  "@/lib/scrum/types.ts",
                  "@/data/nav.ts"]
imports:         ["lucide-react", "@/lib/utils",
                  "@/components/ui/badge", "@/components/ui/card",
                  "@/components/ui/progress"]
exports:         ["ProjectSummaryCard", "ProjectSummary",
                  "ProjectSummaryStatus", "ProjectSummaryMethodology",
                  "ProjectSummaryVisibility"]
useBy:           ["@/app/(app)/scrum/projects/[projectId]/project-detail-content.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir un résumé clair et coloré d'un projet",
                  "*en tant qu'utilisateur je veux que les compteurs soient fusionnés avec les boards cliquables"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/
import { CalendarDays, CircleDot, GitBranch, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export type ProjectSummaryStatus =
  | "PLANNING"
  | "ACTIVE"
  | "ON_HOLD"
  | "COMPLETED"
  | "ARCHIVED"
  | "CANCELLED";

export type ProjectSummaryMethodology =
  | "SCRUM"
  | "KANBAN"
  | "SCRUMBAN"
  | "WATERFALL"
  | "HYBRID"
  | "CUSTOM";

export type ProjectSummaryVisibility = "PRIVATE" | "INTERNAL" | "PUBLIC";

export type ProjectSummary = {
  id: string;
  name: string;
  key: string;
  description?: string;
  status: ProjectSummaryStatus;
  methodology: ProjectSummaryMethodology;
  visibility: ProjectSummaryVisibility;
  progressPercent: number;
  counts: {
    features: number;
    personas: number;
    epics: number;
    userStories: number;
    tasks: number;
    sprints: number;
  };
  startDate?: string | null;
  targetDate?: string | null;
  updatedAt?: string | null;
};

type ProjectSummaryCardProps = {
  project: ProjectSummary;
  className?: string;
};

const STATUS_LABEL: Record<ProjectSummaryStatus, string> = {
  PLANNING: "Planification",
  ACTIVE: "Actif",
  ON_HOLD: "En pause",
  COMPLETED: "Terminé",
  ARCHIVED: "Archivé",
  CANCELLED: "Annulé",
};

const STATUS_BAR: Record<ProjectSummaryStatus, string> = {
  PLANNING: "bg-blue-500",
  ACTIVE: "bg-emerald-500",
  ON_HOLD: "bg-amber-500",
  COMPLETED: "bg-emerald-600",
  ARCHIVED: "bg-zinc-400",
  CANCELLED: "bg-rose-500",
};

const STATUS_BADGE: Record<ProjectSummaryStatus, string> = {
  PLANNING:
    "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  ACTIVE:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  ON_HOLD:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  COMPLETED:
    "border-emerald-600/30 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300",
  ARCHIVED:
    "border-zinc-400/30 bg-zinc-400/10 text-zinc-700 dark:text-zinc-300",
  CANCELLED:
    "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

const METHODOLOGY_LABEL: Record<ProjectSummaryMethodology, string> = {
  SCRUM: "Scrum",
  KANBAN: "Kanban",
  SCRUMBAN: "Scrumban",
  WATERFALL: "Waterfall",
  HYBRID: "Hybride",
  CUSTOM: "Personnalisée",
};

const VISIBILITY_LABEL: Record<ProjectSummaryVisibility, string> = {
  PRIVATE: "Privé",
  INTERNAL: "Interne",
  PUBLIC: "Public",
};

function formatDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function clampPercent(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function ProjectSummaryCard({
  project,
  className,
}: ProjectSummaryCardProps) {
  const percent = clampPercent(project.progressPercent);
  const statusBar = STATUS_BAR[project.status];
  const statusBadge = STATUS_BADGE[project.status];

  return (
    <Card
      className={cn(
        "relative flex h-full flex-col overflow-hidden border-border/60",
        className,
      )}
      aria-label={`Résumé du projet ${project.name}`}
    >
      <span
        aria-hidden
        className={cn("absolute inset-y-0 left-0 w-1", statusBar)}
      />

      <CardHeader className="gap-1 pl-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col gap-0.5">
            <CardTitle className="truncate text-base">{project.name}</CardTitle>
            <CardDescription className="font-mono text-[11px] uppercase tracking-wide">
              {project.key}
            </CardDescription>
          </div>
          <Badge variant="outline" className={cn("shrink-0", statusBadge)}>
            {STATUS_LABEL[project.status]}
          </Badge>
        </div>
        {project.description && (
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
            {project.description}
          </p>
        )}
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-3 pl-5">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-md bg-blue-500/10 px-1.5 py-0.5 text-blue-700 dark:text-blue-300">
            <GitBranch className="size-3" aria-hidden />
            {METHODOLOGY_LABEL[project.methodology]}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-violet-500/10 px-1.5 py-0.5 text-violet-700 dark:text-violet-300">
            <CircleDot className="size-3" aria-hidden />
            {VISIBILITY_LABEL[project.visibility]}
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Progression</span>
            <span className="font-semibold tabular-nums text-foreground">
              {percent}%
            </span>
          </div>
          <Progress
            value={percent}
            aria-label="Progression du projet"
            className="bg-blue-500/10 [&>[data-slot=progress-indicator]]:bg-gradient-to-r [&>[data-slot=progress-indicator]]:from-blue-500 [&>[data-slot=progress-indicator]]:to-emerald-500"
          />
        </div>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pl-5 pt-3 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <CalendarDays className="size-3 text-blue-500" aria-hidden />
          Début : {formatDate(project.startDate)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Target className="size-3 text-amber-500" aria-hidden />
          Cible : {formatDate(project.targetDate)}
        </span>
      </CardFooter>
    </Card>
  );
}
