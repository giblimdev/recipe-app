/*
path :           lib/scrum/badge-colors.ts
tag :            ["scrum", "colors", "badge", "status", "priority",
                  "view-mode", "design-system", "helper"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Centralise les classes Tailwind de couleur pour les
                 badges de statut, priorité et mode d'affichage du module
                 Scrum. Chaque fonction retourne une string de classes
                 cohérente avec la palette validée (blue, violet, amber,
                 emerald, cyan, rose, orange, zinc). Permet de modifier
                 la palette en un seul endroit au lieu de dupliquer les
                 classes dans chaque composant. Aucune dépendance React,
                 Prisma ni Zod : pur helper importable partout. Les
                 classes sont compatibles light/dark via les variantes
                 dark:.

flow:            projectStatusClasses(status) → string de classes
                 (border/bg/text) selon ProjectStatus.
                 storyStatusClasses(status) → string selon StoryStatus
                 (TODO/DOING/DONE).
                 sprintStatusClasses(status) → string selon SprintStatus
                 (PLANNED/ACTIVE/DONE).
                 priorityClasses(priority) → string selon IssuePriority
                 (LOWEST..HIGHEST).
                 viewModeClasses(mode) → string selon ViewMode
                 (list/grid/kanban).
                 Chaque fonction a un fallback neutre pour les valeurs
                 inconnues.

ecosystem:       Scrum = [
                   "@/lib/scrum/badge-colors.ts",
                   "@/lib/scrum/types.ts",
                 ]
relatedFiles:    ["@/lib/scrum/types.ts",
                  "@/components/scrum/ProjectSummaryCard.tsx",
                  "@/components/scrum/items/ProjectItem.tsx",
                  "@/components/scrum/items/EpicItem.tsx",
                  "@/components/scrum/items/UserStoryItem.tsx",
                  "@/components/scrum/items/SprintItem.tsx",
                  "@/components/scrum/items/TaskItem.tsx"]
imports:         ["@/lib/scrum/types"]
exports:         ["projectStatusClasses", "storyStatusClasses",
                  "sprintStatusClasses", "priorityClasses",
                  "viewModeClasses"]
useBy:           ["@/components/scrum/ProjectSummaryCard.tsx",
                  "@/components/scrum/items/ProjectItem.tsx",
                  "@/components/scrum/items/EpicItem.tsx",
                  "@/components/scrum/items/UserStoryItem.tsx",
                  "@/components/scrum/items/SprintItem.tsx"]

userStories:     ["*en tant que développeur je veux une palette unique pour tous les badges Scrum",
                  "*en tant qu'utilisateur je veux des statuts visuellement distincts et lisibles"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import type {
  IssuePriority,
  ProjectStatus,
  SprintStatus,
  StoryStatus,
  ViewMode,
} from "@/lib/scrum/types";

const NEUTRAL =
  "border-border bg-muted/40 text-muted-foreground";

export function projectStatusClasses(status: ProjectStatus | string): string {
  switch (status) {
    case "ACTIVE":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
    case "PLANNING":
      return "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300";
    case "ON_HOLD":
      return "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300";
    case "COMPLETED":
      return "border-emerald-600/30 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300";
    case "CANCELLED":
      return "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300";
    case "ARCHIVED":
      return "border-zinc-400/30 bg-zinc-400/10 text-zinc-700 dark:text-zinc-300";
    default:
      return NEUTRAL;
  }
}

export function storyStatusClasses(status: StoryStatus | string): string {
  switch (status) {
    case "TODO":
      return "border-zinc-400/30 bg-zinc-400/10 text-zinc-700 dark:text-zinc-300";
    case "DOING":
      return "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300";
    case "DONE":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
    default:
      return NEUTRAL;
  }
}

export function sprintStatusClasses(status: SprintStatus | string): string {
  switch (status) {
    case "PLANNED":
      return "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300";
    case "ACTIVE":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
    case "DONE":
      return "border-zinc-400/30 bg-zinc-400/10 text-zinc-700 dark:text-zinc-300";
    default:
      return NEUTRAL;
  }
}

export function priorityClasses(priority: IssuePriority | string): string {
  switch (priority) {
    case "LOWEST":
      return "border-zinc-400/30 bg-zinc-400/10 text-zinc-700 dark:text-zinc-300";
    case "LOW":
      return "border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300";
    case "MEDIUM":
      return "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300";
    case "HIGH":
      return "border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-300";
    case "HIGHEST":
      return "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300";
    default:
      return NEUTRAL;
  }
}

export function viewModeClasses(mode: ViewMode | string): string {
  switch (mode) {
    case "list":
      return "border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-300";
    case "grid":
      return "border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300";
    case "kanban":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
    default:
      return NEUTRAL;
  }
}