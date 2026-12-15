/*
path :           components/shared/ViewToggle.tsx
tag :            ["ui", "shared", "view-toggle", "localstorage", "a11y", "use-sync-external-store", "accent"]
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

                 DESIGN (amélioré) :
                 - Container : `bg-muted/40` + `border` → contraste subtil
                   avec la page (le segment actif "ressort").
                 - Segment actif : couleur pleine (`bg-primary` ou `tone`
                   selon la prop) + texte contrasté + hover préservé.
                 - Segment inactif : `text-muted-foreground` + hover ghost
                   (`bg-accent` fourni par le variant shadcn).
                 - `transition-colors` sur chaque bouton → feedback fluide.
                 - `tone?: AccentTone` (optionnel) : teinte le segment actif
                   avec la couleur de la page (emerald pour Ingrédients,
                   blue pour Recettes, amber pour Établissements, violet
                   pour Menus…). Sans `tone`, utilise `bg-primary`.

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
relatedFiles :   ["@/components/shared/SortSelect.tsx", "@/components/shared/AccentCard.tsx"]
imports :        ["react", "lucide-react", "@/components/ui/button", "@/components/shared/AccentCard"]
exports :        ["ViewToggle", "ViewMode", "ViewToggleProps"]
useBy :          ["@/components/workspace/WorkspacesView.tsx", "@/app/superadmin/allergens/page.tsx", "@/app/business/workspaces/[workspaceId]/ingredients/page.tsx"]

userStories :    ["*en tant qu'utilisateur je veux basculer entre liste et grille et que mon choix soit conservé",
                  "*en tant qu'utilisateur je veux que le toggle porte la couleur de la page (emerald pour Ingrédients, blue pour Recettes…)",
                  "*en tant qu'utilisateur je veux un rendu visuellement clair : segment actif bien distinct"]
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
import type { AccentTone } from "@/components/shared/AccentCard";

export type ViewMode = "list" | "grid";

export type ViewToggleProps = {
  storageKey: string;
  value?: ViewMode;
  onChange?: (value: ViewMode) => void;
  className?: string;
  /**
   * Couleur d'accent du segment actif.
   * Sans `tone` → utilise `bg-primary` (couleur principale du thème).
   * Avec `tone` → utilise la teinte correspondante (emerald, blue, amber…).
   */
  tone?: AccentTone;
};

function isViewMode(v: string | null): v is ViewMode {
  return v === "list" || v === "grid";
}

const VIEWTOGGLE_EVENT = "viewtoggle:change";

/* ------------------------------------------------------------------ */
/* Palette tone → classes du segment actif (aligné AccentCard)         */
/* ------------------------------------------------------------------ */

const ACTIVE_TONE: Record<AccentTone, string> = {
  slate:
    "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:bg-slate-900",
  red: "bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-950/60 dark:text-red-300 dark:hover:bg-red-950",
  orange:
    "bg-orange-100 text-orange-700 hover:bg-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:hover:bg-orange-950",
  amber:
    "bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:hover:bg-amber-950",
  yellow:
    "bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-950/60 dark:text-yellow-300 dark:hover:bg-yellow-950",
  lime: "bg-lime-100 text-lime-800 hover:bg-lime-200 dark:bg-lime-950/60 dark:text-lime-300 dark:hover:bg-lime-950",
  green:
    "bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-950/60 dark:text-green-300 dark:hover:bg-green-950",
  emerald:
    "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-950",
  teal: "bg-teal-100 text-teal-700 hover:bg-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:hover:bg-teal-950",
  cyan: "bg-cyan-100 text-cyan-700 hover:bg-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-300 dark:hover:bg-cyan-950",
  sky: "bg-sky-100 text-sky-700 hover:bg-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:hover:bg-sky-950",
  blue: "bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-950",
  indigo:
    "bg-indigo-100 text-indigo-700 hover:bg-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-950",
  violet:
    "bg-violet-100 text-violet-700 hover:bg-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:hover:bg-violet-950",
  purple:
    "bg-purple-100 text-purple-700 hover:bg-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:hover:bg-purple-950",
  fuchsia:
    "bg-fuchsia-100 text-fuchsia-700 hover:bg-fuchsia-200 dark:bg-fuchsia-950/60 dark:text-fuchsia-300 dark:hover:bg-fuchsia-950",
  pink: "bg-pink-100 text-pink-700 hover:bg-pink-200 dark:bg-pink-950/60 dark:text-pink-300 dark:hover:bg-pink-950",
  rose: "bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-950",
};

export function ViewToggle({
  storageKey,
  value,
  onChange,
  className,
  tone,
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

  // Segment actif : `tone` (si fourni) sinon `primary` du thème.
  const activeClasses = tone
    ? ACTIVE_TONE[tone]
    : "bg-primary text-primary-foreground hover:bg-primary/90";

  return (
    <div
      role="group"
      aria-label="Mode d'affichage"
      className={`inline-flex overflow-hidden rounded-md border bg-muted/40 ${className ?? ""}`}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => update("list")}
        aria-pressed={current === "list"}
        aria-label="Vue liste"
        className={`h-11 w-11 rounded-none transition-colors ${
          current === "list" ? activeClasses : "text-muted-foreground"
        }`}
      >
        <List className="h-4 w-4" aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => update("grid")}
        aria-pressed={current === "grid"}
        aria-label="Vue grille"
        className={`h-11 w-11 rounded-none transition-colors ${
          current === "grid" ? activeClasses : "text-muted-foreground"
        }`}
      >
        <LayoutGrid className="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>
  );
}