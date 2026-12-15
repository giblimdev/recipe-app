/*
path :           components/shared/ViewToggle.tsx
tag :            ["ui", "shared", "view-toggle", "localstorage", "a11y", "use-sync-external-store"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Segmented control liste/grille persistant le choix par module
                 dans localStorage (clé storageKey). Boutons 44×44, aria-pressed.
                 Lit l'état externe via useSyncExternalStore (pas de setState
                 synchrone dans un useEffect → conforme au lint React 19
                 react-hooks/set-state-in-effect). Sync inter-onglets via
                 l'événement natif "storage" + événement custom "viewtoggle:change"
                 pour la même tab. Si `value` est fourni, mode contrôlé
                 (localStorage ignoré). Sinon, mode non contrôlé persistant.

flow :           useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
                 → snapshot = value (si contrôlé) sinon localStorage[storageKey]
                 sinon "list". Clic → update(next) : localStorage.setItem +
                 dispatch viewtoggle:change → subscribe → re-read → onChange.
                 Server snapshot = value ?? "list" (hydratation cohérente).

ecosystem :      SharedUI = [
                   "@/components/shared/BusinessPageHeader.tsx",
                   "@/components/shared/ConfirmDialog.tsx",
                   "@/components/shared/DeleteDialog.tsx",
                   "@/components/shared/EmptyState.tsx",
                   "@/components/shared/ErrorState.tsx",
                   "@/components/shared/FormField.tsx",
                   "@/components/shared/JsonEditor.tsx",
                   "@/components/shared/LoadingState.tsx",
                   "@/components/shared/PageActions.tsx",
                   "@/components/shared/PageBreadcrumb.tsx",
                   "@/components/shared/SearchInput.tsx",
                   "@/components/shared/SortSelect.tsx",
                   "@/components/shared/StatusBadge.tsx",
                   "@/components/shared/ViewToggle.tsx",
                 ]
relatedFiles :   ["@/components/shared/SortSelect.tsx"]
imports :        ["react", "lucide-react", "@/components/ui/button"]
exports :        ["ViewToggle", "ViewMode", "ViewToggleProps"]
useBy :          ["@/components/workspace/WorkspacesView.tsx", "@/app/superadmin/allergens/page.tsx", "@/app/business/workspaces/[workspaceId]/ingredients/page.tsx"]

userStories :    ["*en tant qu'utilisateur je veux basculer entre liste et grille et que mon choix soit conservé"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";
// "use client" requis : localStorage + événements window + interaction.

import { useCallback, useSyncExternalStore } from "react";
import { LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";

export type ViewMode = "list" | "grid";

export type ViewToggleProps = {
  storageKey: string;
  value?: ViewMode;
  onChange?: (value: ViewMode) => void;
  className?: string;
};

function isViewMode(v: string | null): v is ViewMode {
  return v === "list" || v === "grid";
}

const VIEWTOGGLE_EVENT = "viewtoggle:change";

export function ViewToggle({
  storageKey,
  value,
  onChange,
  className,
}: ViewToggleProps) {
  const isControlled = value !== undefined;

  const subscribe = useCallback(
    (cb: () => void) => {
      if (typeof window === "undefined") return () => {};
      const onStorage = (e: StorageEvent) => {
        // e.key === null : localStorage.clear() côté autre onglet
        if (e.key === null || e.key === storageKey) cb();
      };
      const onLocal = () => cb();
      window.addEventListener("storage", onStorage);
      window.addEventListener(VIEWTOGGLE_EVENT, onLocal);
      return () => {
        window.removeEventListener("storage", onStorage);
        window.removeEventListener(VIEWTOGGLE_EVENT, onLocal);
      };
    },
    [storageKey],
  );

  const getSnapshot = useCallback((): ViewMode => {
    if (isControlled && value) return value;
    try {
      const saved = localStorage.getItem(storageKey);
      return isViewMode(saved) ? saved : "list";
    } catch {
      // localStorage indisponible (mode privé, quota) : fallback
      return "list";
    }
  }, [isControlled, value, storageKey]);

  const getServerSnapshot = useCallback((): ViewMode => {
    return isControlled && value ? value : "list";
  }, [isControlled, value]);

  const stored = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const current = isControlled ? value : stored;

  const update = (next: ViewMode) => {
    try {
      localStorage.setItem(storageKey, next);
      // L'événement natif "storage" ne fire pas dans la même tab :
      // on émet un événement custom pour forcer la relecture locale.
      window.dispatchEvent(new Event(VIEWTOGGLE_EVENT));
    } catch {
      // localStorage indisponible : on continue sans persistance
    }
    onChange?.(next);
  };

  return (
    <div
      role="group"
      aria-label="Mode d'affichage"
      className={`inline-flex rounded-md border ${className ?? ""}`}
    >
      <Button
        type="button"
        variant={current === "list" ? "secondary" : "ghost"}
        size="icon"
        onClick={() => update("list")}
        aria-pressed={current === "list"}
        aria-label="Vue liste"
        className="h-11 w-11 rounded-r-none"
      >
        <List className="h-4 w-4" aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant={current === "grid" ? "secondary" : "ghost"}
        size="icon"
        onClick={() => update("grid")}
        aria-pressed={current === "grid"}
        aria-label="Vue grille"
        className="h-11 w-11 rounded-l-none"
      >
        <LayoutGrid className="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>
  );
}