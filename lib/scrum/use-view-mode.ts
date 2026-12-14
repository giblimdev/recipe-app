/*
path :           lib/scrum/use-view-mode.ts
tag :            ["scrum", "view-mode", "hook", "client", "ui"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Hook client de gestion du mode d'affichage d'une liste
                 Scrum. Prend le mode initial calculé côté serveur (via
                 readProjectViewMode) et une Server Action de persistance
                 (updateViewMode). Expose { mode, setMode, pending, mounted }.
                 - setMode(next) fait un optimistic update local immédiat,
                   puis appelle onPersist(next) ; en cas d'échec ({ ok:false }),
                   rollback + toast.error.
                 - mounted évite le mismatch SSR/CSR (le mode initial est
                   celui rendu par le serveur, donc pas de flash).
                 Ne fait AUCUN accès DB direct : tout passe par onPersist.
                 "use client" justifié : useState/useEffect + toast.

flow:            useViewMode({ initialMode, onPersist, allowed }) →
                 useState(initialMode) → setMode(next) → si next === mode
                 return → setMode(next) local → onPersist(next) →
                 si !ok : setMode(previous) + toast.error → pending false.

ecosystem:       Scrum = [
                   "@/lib/scrum/types.ts",
                   "@/lib/scrum/view-mode.ts",
                   "@/lib/scrum/use-view-mode.ts",
                   "@/components/scrum/ViewModeToggle.tsx",
                   "@/components/scrum/ScrumListToolbar.tsx",
                   "@/components/scrum/ScrumSortableView.tsx",
                 ]
relatedFiles:    ["@/lib/scrum/view-mode.ts",
                  "@/(app)/scrum/actions/project.ts"]
imports:         ["react", "sonner", "@/lib/scrum/types", "@/lib/scrum/view-mode"]
exports:         ["useViewMode", "UseViewModeOptions"]
useBy:           ["@/components/scrum/ScrumListToolbar.tsx",
                  "@/components/scrum/ScrumSortableView.tsx"]

userStories:     ["*en tant qu'utilisateur je veux choisir list/grid/kanban et que mon choix soit conservé"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import { toast } from "sonner";
import type { ViewMode } from "@/lib/scrum/types";
import { VIEW_MODES, normalizeViewMode } from "@/lib/scrum/view-mode";

export type UseViewModeOptions = {
  initialMode: ViewMode;
  onPersist: (next: ViewMode) => Promise<{ ok: boolean; error?: string }>;
  allowed?: readonly ViewMode[];
};

export function useViewMode({
  initialMode,
  onPersist,
  allowed = VIEW_MODES,
}: UseViewModeOptions) {
  const safeInitial = normalizeViewMode(initialMode, allowed);
  const [mode, setModeState] = React.useState<ViewMode>(safeInitial);
  const [pending, setPending] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const setMode = React.useCallback(
    async (next: ViewMode) => {
      if (!allowed.includes(next) || next === mode || pending) return;
      const previous = mode;
      setModeState(next);
      setPending(true);
      try {
        const result = await onPersist(next);
        if (!result.ok) {
          setModeState(previous);
          toast.error(result.error ?? "Impossible d'enregistrer le mode d'affichage.");
        }
      } catch {
        setModeState(previous);
        toast.error("Impossible d'enregistrer le mode d'affichage.");
      } finally {
        setPending(false);
      }
    },
    [allowed, mode, onPersist, pending],
  );

  return { mode, setMode, pending, mounted };
}