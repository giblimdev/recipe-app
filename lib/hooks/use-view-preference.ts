/*
path :           lib/hooks/use-view-preference.ts
tag :            ["hooks", "view-preference", "localstorage", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Persiste le mode liste/grille par module (clé localStorage
                 `view:<moduleKey>`). Utilise useSyncExternalStore pour :
                 - éviter les warnings React Compiler (pas de setState dans
                   useEffect) ;
                 - gérer le SSR (getServerSnapshot → defaultMode) ;
                 - synchroniser cross-tab (localStorage) ET same-tab (via
                   un emitter custom).

                 Remplace les useState<"list" | "grid"> locaux des Vues
                 (WorkspacesView, IngredientsView, RecipesView, TeamsView,
                 MenusView). Migration progressive possible : garder le
                 useState local fonctionne encore — migrer fichier par
                 fichier quand tu les touches.

                 ⚠️ Module key doit être STABLE (pas d'id dynamique) :
                 ex. "workspaces", "ingredients", "recipes", "teams", "menus".

flow :           useViewPreference("ingredients") → [mode, setMode].

userStories :    ["*en tant qu'utilisateur je veux que mon choix liste/grille soit mémorisé"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useCallback, useSyncExternalStore } from "react";

export type ViewMode = "list" | "grid";

const STORAGE_PREFIX = "view:";
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useViewPreference(
  moduleKey: string,
  defaultMode: ViewMode = "list",
): [ViewMode, (next: ViewMode) => void] {
  const key = STORAGE_PREFIX + moduleKey;

  const getSnapshot = (): ViewMode => {
    if (typeof window === "undefined") return defaultMode;
    const v = window.localStorage.getItem(key);
    return v === "list" || v === "grid" ? v : defaultMode;
  };

  const getServerSnapshot = (): ViewMode => defaultMode;

  const mode = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setMode = useCallback(
    (next: ViewMode) => {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(key, next);
      }
      emit();
    },
    [key],
  );

  return [mode, setMode];
}