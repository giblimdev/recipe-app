/*
path :           lib/dnd/reorder.ts
tag :            ["dnd", "reorder", "helper", "pure", "optimistic"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        true

role :           Helpers purs pour le DnD : computeNewOrder (déplace un élément
                 d'un index à un autre et renumérote displayOrder à 0..n-1),
                 normalizeDisplayOrder (renumérote une liste existante sans
                 changement d'ordre, pour aligner les displayOrder persistés
                 après un import ou une corruption). Aucun effet de bord ni
                 accès au DOM — utilisable côté serveur ET client.

flow :           computeNewOrder(items, from, to) → nouveau tableau.
                 normalizeDisplayOrder(items) → nouveau tableau renuméroté.

ecosystem :      Dnd = [
                   "@/components/dnd/DragHandle.tsx",
                   "@/components/dnd/SortableGrid.tsx",
                   "@/components/dnd/SortableItem.tsx",
                   "@/components/dnd/SortableList.tsx",
                   "@/lib/dnd/reorder.ts",
                   "@/lib/dnd/types.ts",
                   "@/lib/dnd/use-sortable.ts",
                 ]
relatedFiles :   ["@/lib/dnd/types.ts", "@/lib/dnd/use-sortable.ts"]
imports :        ["@/lib/dnd/types"]
exports :        ["computeNewOrder", "normalizeDisplayOrder"]
useBy :          ["@/lib/dnd/use-sortable.ts", "@/components/dnd/SortableList.tsx", "@/components/dnd/SortableGrid.tsx"]

userStories :    ["*en tant que développeur je veux des helpers purs pour recalculer un ordre après déplacement"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { SortableItemMeta } from "@/lib/dnd/types";

export function computeNewOrder<T extends SortableItemMeta>(
  items: T[],
  fromIndex: number,
  toIndex: number,
): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length
  ) {
    return items;
  }
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  if (!moved) return items;
  next.splice(toIndex, 0, moved);
  return next.map((item, idx) => ({ ...item, displayOrder: idx }));
}

export function normalizeDisplayOrder<T extends SortableItemMeta>(
  items: T[],
): T[] {
  return items.map((item, idx) => ({ ...item, displayOrder: idx }));
}