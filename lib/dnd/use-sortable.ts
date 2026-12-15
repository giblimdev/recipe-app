/*
path :           lib/dnd/use-sortable.ts
tag :            ["dnd", "hook", "client", "sortable", "optimistic"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        true

role :           Hook client pour gérer le drag & drop d'une collection triable.
                 Prend les items externes (props du Server Component) + un
                 callback onReorder qui retourne true si l'action a réussi.
                 Expose { items, handleDragEnd, isReordering }.
                 Le state optimiste visuel est géré par dnd-kit lui-même
                 pendant le drag ; après le drop, la liste est re-rendue par
                 le parent via router.refresh() → nouvelles props → nouveau
                 rendu. Aucun setState dans un effet → conforme lint React 19.

flow :           onDragEnd(active, over) → computeNewOrder → onReorder(next)
                 → si succès, le parent refresh ; si échec, la liste reste à
                 l'identique (pas d'état local stale).

ecosystem :      Dnd = [
                   "@/components/dnd/DragHandle.tsx",
                   "@/components/dnd/SortableGrid.tsx",
                   "@/components/dnd/SortableList.tsx",
                   "@/lib/dnd/reorder.ts",
                   "@/lib/dnd/types.ts",
                   "@/lib/dnd/use-sortable.ts",
                 ]
relatedFiles :   ["@/lib/dnd/reorder.ts", "@/lib/dnd/types.ts"]
imports :        ["react", "@/lib/dnd/reorder", "@/lib/dnd/types"]
exports :        ["useSortableState", "UseSortableStateReturn"]
useBy :          ["@/components/dnd/SortableList.tsx", "@/components/dnd/SortableGrid.tsx"]

userStories :    ["*en tant qu'utilisateur je veux un réordonnancement fluide avec rollback en cas d'échec"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";
// "use client" requis : hook avec state + interaction drag & drop.

import { useCallback, useState } from "react";
import { computeNewOrder } from "@/lib/dnd/reorder";
import type { SortableItemMeta } from "@/lib/dnd/types";

export type UseSortableStateReturn<T extends SortableItemMeta> = {
  items: T[];
  handleDragEnd: (activeId: string, overId: string) => Promise<void>;
  isReordering: boolean;
};

export function useSortableState<T extends SortableItemMeta>(
  externalItems: T[],
  onReorder: (next: T[]) => Promise<boolean>,
): UseSortableStateReturn<T> {
  const [isReordering, setIsReordering] = useState(false);

  const handleDragEnd = useCallback(
    async (activeId: string, overId: string) => {
      if (activeId === overId) return;

      const oldIndex = externalItems.findIndex((i) => i.id === activeId);
      const newIndex = externalItems.findIndex((i) => i.id === overId);
      if (oldIndex === -1 || newIndex === -1) return;

      const next = computeNewOrder(externalItems, oldIndex, newIndex);
      setIsReordering(true);
      try {
        await onReorder(next);
      } finally {
        setIsReordering(false);
      }
    },
    [externalItems, onReorder],
  );

  return { items: externalItems, handleDragEnd, isReordering };
}