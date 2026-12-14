/*
path :           components/scrum/ViewModeToggle.tsx
tag :            ["scrum", "view-mode", "toggle", "client", "ui", "list", "grid", "kanban"]
projectId:       <UltimateBaseApp>
type:            component
generic:         true

role:            Sélecteur de mode d'affichage (list / grid / kanban) pour
                 les listes Scrum. Composant client (boutons + aria-pressed).
                 N'utilise PAS de ToggleGroup shadcn (dépendance non
                 confirmée) : trois Button shadcn groupés, accessibles,
                 avec icônes lucide (List, LayoutGrid, Kanban). Désactivé
                 pendant la persistance. Mobile first (icônes seules
                 sur petit écran, libellés à partir de sm).
                 "use client" justifié : onClick handlers + état pending.

flow:            ViewModeToggle({ value, onChange, modes, disabled? }) →
                 <div role="group"> → modes.map(mode → <Button
                 variant={value===mode ? "default" : "outline"}
                 aria-pressed={value===mode} onClick={() => onChange(mode)}>
                 icône + libellé).

ecosystem:       Scrum = [ 
                   "@/lib/scrum/types.ts",
                   "@/components/scrum/ViewModeToggle.tsx",
                   "@/components/scrum/ScrumListToolbar.tsx",
                 ]
relatedFiles:    ["@/lib/scrum/types.ts",
                  "@/lib/scrum/view-mode.ts"]
imports:         ["react", "lucide-react", "@/lib/scrum/types",
                  "@/components/ui/button", "@/lib/utils"]
exports:         ["ViewModeToggle", "ViewModeToggleProps"]
useBy:           ["@/app/(app)/scrum/components/ScrumListToolbar.tsx"]

userStories:     ["*en tant qu'utilisateur je veux choisir entre liste, grille et kanban"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import { Kanban, LayoutGrid, List } from "lucide-react";
import type { ViewMode } from "@/lib/scrum/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MODE_META: Record<ViewMode, { label: string; icon: React.ReactNode }> = {
  list: { label: "Liste", icon: <List className="size-4" aria-hidden /> },
  grid: {
    label: "Grille",
    icon: <LayoutGrid className="size-4" aria-hidden />,
  },
  kanban: { label: "Kanban", icon: <Kanban className="size-4" aria-hidden /> },
};

export type ViewModeToggleProps = {
  value: ViewMode;
  onChange: (next: ViewMode) => void;
  modes?: readonly ViewMode[];
  disabled?: boolean;
  className?: string;
};

export function ViewModeToggle({
  value,
  onChange,
  modes = ["list", "grid", "kanban"],
  disabled,
  className,
}: ViewModeToggleProps) {
  return (
    <div
      role="group"
      aria-label="Mode d'affichage"
      className={cn(
        "inline-flex items-center gap-1 rounded-md border border-border/60 p-1",
        className,
      )}
    >
      {modes.map((mode) => {
        const meta = MODE_META[mode];
        const active = value === mode;
        return (
          <Button
            key={mode}
            type="button"
            size="sm"
            variant={active ? "default" : "ghost"}
            aria-pressed={active}
            disabled={disabled}
            onClick={() => onChange(mode)}
            className="gap-1.5"
          >
            {meta.icon}
            <span className="hidden sm:inline">{meta.label}</span>
            <span className="sr-only sm:hidden">{meta.label}</span>
          </Button>
        );
      })}
    </div>
  );
}
