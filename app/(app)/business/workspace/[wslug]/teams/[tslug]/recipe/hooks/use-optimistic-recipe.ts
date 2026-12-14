/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/hooks/use-optimistic-recipe.ts
tag :            ["hook", "optimistic", "reorder", "delete", "client"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Mise à jour optimiste d'une liste d'items identifiables par
                 `id`. Fournit deleteItem(id) et reorder(from, to) qui
                 modifient l'état local immédiatement puis appellent l'action
                 serveur fournie ; en cas d'échec, l'état précédent est restauré
                 et l'erreur est exposée. Générique : fonctionne avec
                 RecipeCardData, Ingredient, etc. Aucune dépendance Prisma.

flow:            deleteItem → snapshot → filter → action → si !success →
                 restore + setError. reorder → snapshot → splice → action → si
                 !success → restore + setError.

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    []
imports:         ["react"]
exports:         ["useOptimisticRecipe",
                  "UseOptimisticRecipeOptions",
                  "UseOptimisticRecipeResult"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux supprimer ou réordonner une recette sans attendre le serveur"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import { useCallback, useState } from "react";

type ActionResult = { success: boolean; error?: string };

export type UseOptimisticRecipeOptions<T extends { id: string }> = {
  initialItems: T[];
  onDelete?: (id: string) => Promise<ActionResult>;
  onReorder?: (ids: string[]) => Promise<ActionResult>;
};

export type UseOptimisticRecipeResult<T extends { id: string }> = {
  items: T[];
  pendingIds: ReadonlySet<string>;
  error: string | null;
  clearError: () => void;
  deleteItem: (id: string) => Promise<boolean>;
  reorder: (from: number, to: number) => Promise<boolean>;
};

export function useOptimisticRecipe<T extends { id: string }>(
  options: UseOptimisticRecipeOptions<T>,
): UseOptimisticRecipeResult<T> {
  const [items, setItems] = useState<T[]>(options.initialItems);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const markPending = useCallback((id: string, pending: boolean) => {
    setPendingIds((current) => {
      const next = new Set(current);
      if (pending) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const deleteItem = useCallback(
    async (id: string): Promise<boolean> => {
      if (!options.onDelete) return false;
      const snapshot = items;
      setItems((current) => current.filter((item) => item.id !== id));
      markPending(id, true);
      setError(null);

      try {
        const result = await options.onDelete(id);
        if (!result.success) {
          setItems(snapshot);
          setError(result.error ?? "La suppression a échoué");
          return false;
        }
        return true;
      } catch (cause) {
        setItems(snapshot);
        setError(cause instanceof Error ? cause.message : "La suppression a échoué");
        return false;
      } finally {
        markPending(id, false);
      }
    },
    [items, markPending, options],
  );

  const reorder = useCallback(
    async (from: number, to: number): Promise<boolean> => {
      if (!options.onReorder) return false;
      if (from === to) return true;
      if (from < 0 || to < 0 || from >= items.length || to >= items.length) {
        return false;
      }

      const snapshot = items;
      const next = [...items];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      setItems(next);
      setError(null);

      try {
        const result = await options.onReorder(next.map((item) => item.id));
        if (!result.success) {
          setItems(snapshot);
          setError(result.error ?? "Le réordonnancement a échoué");
          return false;
        }
        return true;
      } catch (cause) {
        setItems(snapshot);
        setError(cause instanceof Error ? cause.message : "Le réordonnancement a échoué");
        return false;
      }
    },
    [items, options],
  );

  return { items, pendingIds, error, clearError, deleteItem, reorder };
}