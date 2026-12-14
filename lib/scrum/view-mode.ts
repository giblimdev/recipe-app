/*
path :           lib/scrum/view-mode.ts
tag :            ["scrum", "view-mode", "helper", "ui", "list", "grid", "kanban"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Helper pur de gestion du mode d'affichage des listes Scrum.
                 Définit ViewMode (déjà exporté par types.ts), la liste
                 VIEW_MODES, deux fonctions pures :
                 - normalizeViewMode(value, allowed) : valide une valeur brute
                   contre une liste de modes autorisés, retourne le premier
                   mode autorisé si invalide.
                 - readProjectViewMode(project, fallback) : lit
                   project.viewMode de façon défensive (null, undefined,
                   valeur inconnue → fallback).
                 Aucune dépendance React ni Prisma : importable côté serveur
                 ET client. Utilisé par le hook use-view-mode.ts et par les
                 pages serveur pour initialiser le mode.

flow:            VIEW_MODES = ["list", "grid", "kanban"].
                 normalizeViewMode(raw, allowed) → si allowed.includes(raw) :
                 raw, sinon allowed[0].
                 readProjectViewMode(project, fallback) →
                 project.viewMode → normalizeViewMode(..., VIEW_MODES) ?? fallback.

ecosystem:       Scrum = [
                   "@/lib/scrum/view-mode.ts",
                   "@/lib/scrum/types.ts",
                   "@/lib/scrum/use-view-mode.ts",
                   "@/components/scrum/ViewModeToggle.tsx",
                   "@/components/scrum/ScrumListToolbar.tsx",
                   "@/components/scrum/ScrumSortableView.tsx",
                 ]
relatedFiles:    ["@/lib/scrum/types.ts",
                  "@/(app)/scrum/actions/project.ts"]
imports:         ["@/lib/scrum/types"]
exports:         ["VIEW_MODES", "normalizeViewMode", "readProjectViewMode"]
useBy:           ["@/lib/scrum/use-view-mode.ts",
                  "@/components/scrum/ViewModeToggle.tsx"]

userStories:     ["*en tant que développeur je veux un helper pur pour valider le mode d'affichage choisi"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import type { Project, ViewMode } from "@/lib/scrum/types";

export const VIEW_MODES: readonly ViewMode[] = ["list", "grid", "kanban"];

export function normalizeViewMode(
  value: unknown,
  allowed: readonly ViewMode[] = VIEW_MODES,
): ViewMode {
  const safeAllowed = allowed.length > 0 ? allowed : VIEW_MODES;
  if (typeof value === "string" && (safeAllowed as readonly string[]).includes(value)) {
    return value as ViewMode;
  }
  return safeAllowed[0] as ViewMode;
}

export function readProjectViewMode(
  project: Pick<Project, "viewMode"> | null | undefined,
  fallback: ViewMode = "list",
): ViewMode {
  if (!project) return fallback;
  return normalizeViewMode(project.viewMode, VIEW_MODES);
}