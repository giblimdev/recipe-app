/*
path :           lib/scrum/use-reorderable-list.ts
tag :            ["scrum", "dnd", "reorder", "hook", "client", "dnd-kit", "sortable"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Hook client de réordonnancement vertical DnD (dnd-kit
                 sortable) réutilisable pour toutes les listes Scrum
                 (features, personas, epics, user stories, tasks, sprints,
                 projets). Gère :
                 - les capteurs (Pointer + Keyboard + sortableKeyboardCoordinates),
                 - l'état local (optimistic update),
                 - le rollback en cas d'échec de la Server Action,
                 - un toast d'erreur.
                 Ne fait AUCUN appel DB direct : la persistance est déléguée
                 à onPersist(orderedIds) fourni par la page.
                 "use client" justifié : useSensor, useSensors,
                 useSortable, arrayMove, useState.

flow:            useReorderableList({ items, onPersist, disabled? }) →
                 useState(localItems = items triés par position) →
                 sensors → handleDragEnd(event) → arrayMove local →
                 setLocalItems(new) → onPersist(ids) → si !ok :
                 setLocalItems(previous) + toast.error.
                 Expose aussi `syncFromServer(items)` pour re-synchroniser
                 après router.refresh().

ecosystem:       Scrum = [
                   "@/lib/scrum/types.ts",
                   "@/lib/scrum/use-reorderable-list.ts",
                   "@/components/scrum/SortableItem.tsx",
                   "@/components/scrum/ScrumSortableView.tsx",
                 ]
relatedFiles:    ["@/lib/scrum/types.ts",
                  "@/(app)/scrum/actions/project.ts"]
imports:         ["react", "@dnd-kit/core", "@dnd-kit/sortable",
                  "sonner", "@/lib/scrum/types"]
exports:         ["useReorderableList", "UseReorderableListOptions",
                  "UseReorderableListResult"]
useBy:           ["@/components/scrum/ScrumSortableView.tsx"]

userStories:     ["*en tant qu'utilisateur je veux réordonner mes éléments par glisser-déposer",
                  "*en tant qu'utilisateur je veux que l'ordre soit persisté en base"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import {
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { toast } from "sonner";

export type ReorderableItem = { id: string; position?: number };

export type UseReorderableListOptions<T extends ReorderableItem> = {
  items: T[];
  onPersist: (orderedIds: string[]) => Promise<{ ok: boolean; error?: string }>;
  disabled?: boolean;
};

export type UseReorderableListResult<T extends ReorderableItem> = {
  localItems: T[];
  sensors: ReturnType<typeof useSensors>;
  handleDragEnd: (event: DragEndEvent) => Promise<void>;
  pending: boolean;
  syncFromServer: (next: T[]) => void;
};

function sortByPosition<T extends ReorderableItem>(list: T[]): T[] {
  return list.slice().sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
}

export function useReorderableList<T extends ReorderableItem>({
  items,
  onPersist,
  disabled = false,
}: UseReorderableListOptions<T>): UseReorderableListResult<T> {
  const [localItems, setLocalItems] = React.useState<T[]>(() =>
    sortByPosition(items),
  );
  const [pending, setPending] = React.useState(false);

  // Re-synchronisation quand le parent reçoit de nouvelles données serveur.
  React.useEffect(() => {
    setLocalItems(sortByPosition(items));
  }, [items]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const syncFromServer = React.useCallback((next: T[]) => {
    setLocalItems(sortByPosition(next));
  }, []);

  const handleDragEnd = React.useCallback(
    async (event: DragEndEvent) => {
      if (disabled || pending) return;
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const oldIndex = localItems.findIndex((i) => i.id === String(active.id));
      const newIndex = localItems.findIndex((i) => i.id === String(over.id));
      if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;

      const previous = localItems;
      const next = arrayMove(localItems, oldIndex, newIndex).map((item, idx) => ({
        ...item,
        position: idx,
      }));

      setLocalItems(next);
      setPending(true);
      try {
        const result = await onPersist(next.map((i) => i.id));
        if (!result.ok) {
          setLocalItems(previous);
          toast.error(result.error ?? "Impossible d'enregistrer le nouvel ordre.");
        }
      } catch {
        setLocalItems(previous);
        toast.error("Impossible d'enregistrer le nouvel ordre.");
      } finally {
        setPending(false);
      }
    },
    [disabled, localItems, onPersist, pending],
  );

  return { localItems, sensors, handleDragEnd, pending, syncFromServer };
}