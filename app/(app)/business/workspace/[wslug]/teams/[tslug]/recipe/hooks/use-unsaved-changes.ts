/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/hooks/use-unsaved-changes.ts
tag :            ["hook", "unsaved-changes", "guard", "client"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Garde de navigation : bloque la fermeture d'onglet quand le
                 formulaire est modifié (beforeunload), et expose une fonction
                 confirmNavigation(callback) que le composant peut appeler avant
                 une navigation interne pour demander confirmation. App Router
                 n'expose pas d'événement global de navigation ; le hook couvre
                 donc le cas navigateur + fournit l'outil pour les liens
                 applicatifs.

flow:            useUnsavedChanges(isDirty) → useEffect (beforeunload) +
                 retourne { confirmNavigation } → appelant l'utilise dans onClick
                 d'un Link ou d'un bouton "Annuler".

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx"]
imports:         ["react"]
exports:         ["useUnsavedChanges"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx"]

userStories:     ["*en tant qu'utilisateur je veux être averti avant de perdre ma saisie"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import { useCallback, useEffect } from "react";

type UnsavedChangesApi = {
  confirmNavigation: (callback: () => void) => void;
};

export function useUnsavedChanges(isDirty: boolean): UnsavedChangesApi {
  useEffect(() => {
    if (!isDirty) return;

    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      // For older browsers
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const confirmNavigation = useCallback(
    (callback: () => void) => {
      if (!isDirty) {
        callback();
        return;
      }
      if (
        window.confirm(
          "Des modifications non enregistrées seront perdues. Continuer ?",
        )
      ) {
        callback();
      }
    },
    [isDirty],
  );

  return { confirmNavigation };
}