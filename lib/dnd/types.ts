/*
path :           lib/dnd/types.ts
tag :            ["dnd", "types", "core", "sortable"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        true

role :           Types transverses pour le DnD (drag & drop). Réexporte
                 ReorderItem depuis lib/validations/common (source unique de
                 vérité pour le schéma) et ajoute SortableItemMeta (id +
                 displayOrder minimal requis par @dnd-kit). Utilisé par tous
                 les modules ayant une liste triable manuellement.

flow :           import par lib/dnd/*, components/dnd/*, et par les modules
                 métier (allergen, ingredient-category, ingredients, recipes,
                 teams, menus, menu-categories, menu-items, item-recipes).

ecosystem :      Dnd = [
                   "@/components/dnd/DragHandle.tsx",
                   "@/components/dnd/SortableGrid.tsx",
                   "@/components/dnd/SortableItem.tsx",
                   "@/components/dnd/SortableList.tsx",
                   "@/lib/dnd/reorder.ts",
                   "@/lib/dnd/types.ts",
                   "@/lib/dnd/use-sortable.ts",
                 ]
relatedFiles :   ["@/lib/validations/common.ts", "@/lib/dnd/reorder.ts"]
imports :        ["@/lib/validations/common"]
exports :        ["ReorderItem", "SortableItemMeta"]
useBy :          ["@/lib/dnd/reorder.ts", "@/components/dnd/SortableList.tsx", "@/components/dnd/SortableGrid.tsx"]

userStories :    ["*en tant que développeur je veux un contrat ReorderItem partagé pour tous les modules triables"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export type { ReorderItem } from "@/lib/validations/common";

export type SortableItemMeta = {
  id: string;
  displayOrder: number;
};