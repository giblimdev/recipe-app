/*
path :           components/scrum/ScrumListToolbar.tsx
tag :            ["scrum", "toolbar", "view-mode", "client", "ui", "sticky"]
projectId:       <UltimateBaseApp>
type:            component
generic:         true

role:            Barre d'outils sticky commune aux listes Scrum. Affiche le
                 ViewModeToggle à gauche, un slot `children` au centre
                 (filtres/recherche spécifiques à la page), et un slot
                 `actions` à droite (bouton Nouveau, Import, etc.).
                 Mobile first : empilement vertical en mobile, ligne en
                 sm+. Tokens shadcn (bg-background/90, backdrop-blur,
                 border-border).
                 "use client" justifié : ViewModeToggle est client.

flow:            ScrumListToolbar({ mode, onModeChange, modes?, actions?,
                 children?, disabled? }) → <div sticky top-3 z-20> →
                 ViewModeToggle + children + actions.

ecosystem:       Scrum = [ 
                   "@/lib/scrum/types.ts",
                   "@/components/scrum/ViewModeToggle.tsx",
                   "@/components/scrum/ScrumListToolbar.tsx",
                   "@/components/scrum/ScrumSortableView.tsx",
                 ]
relatedFiles:    ["@/components/scrum/ViewModeToggle.tsx"]
imports:         ["react", "@/lib/scrum/types",
                  "@/app/(app)/scrum/components/ViewModeToggle", "@/lib/utils"]
exports:         ["ScrumListToolbar", "ScrumListToolbarProps"]
useBy:           ["@/components/scrum/ScrumSortableView.tsx"]

userStories:     ["*en tant qu'utilisateur je veux une barre d'outils unifiée en haut de mes listes"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import type { ViewMode } from "@/lib/scrum/types";
import { ViewModeToggle } from "@/app/(app)/scrum/components/ViewModeToggle";
import { cn } from "@/lib/utils";

export type ScrumListToolbarProps = {
  mode: ViewMode;
  onModeChange: (next: ViewMode) => void;
  modes?: readonly ViewMode[];
  actions?: React.ReactNode;
  children?: React.ReactNode;
  disabled?: boolean;
  className?: string;
};

export function ScrumListToolbar({
  mode,
  onModeChange,
  modes,
  actions,
  children,
  disabled,
  className,
}: ScrumListToolbarProps) {
  return (
    <div
      className={cn(
        "sticky top-3 z-20 flex flex-col gap-3 rounded-xl border border-border/60 bg-background/90 p-3 shadow-sm backdrop-blur sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <ViewModeToggle
        value={mode}
        onChange={onModeChange}
        modes={modes}
        disabled={disabled}
      />
      <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
        {children}
        {actions}
      </div>
    </div>
  );
}
