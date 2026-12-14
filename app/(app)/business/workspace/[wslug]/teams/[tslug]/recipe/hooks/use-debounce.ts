/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/hooks/use-debounce.ts
tag :            ["hook", "debounce", "client"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Retarde la propagation d'une valeur pendant `delay` ms.
                 Utilisé pour l'autocomplete d'ingrédients (évite un fetch à
                 chaque frappe). Reset du timer à chaque changement de valeur.

flow:            useDebounce(value, delay) → useEffect (timer) → retourne
                 la dernière valeur stable après le délai.

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    []
imports:         ["react"]
exports:         ["useDebounce"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-picker.tsx"]

userStories:     ["*en tant qu'utilisateur je veux une recherche d'ingrédient fluide sans requête par frappe"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}