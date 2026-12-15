/*
path :           lib/hooks/use-debounce.ts
tag :            ["hooks", "debounce", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        true

role :           Debounce une valeur (par défaut 300 ms). Utilisé par les
                 barres de recherche (IngredientsView, RecipesView, MenusView,
                 TeamsView…) qui recopiaient la même logique useEffect +
                 setTimeout dans chaque composant.

                 ⚠️ Le setState se fait DANS le callback setTimeout (async),
                 pas en début d'effect → pas de warning React Compiler.

flow :           useDebounce(value, delayMs) → valeur retardée.

userStories :    ["*en tant que développeur je veux un hook useDebounce factorisé"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}