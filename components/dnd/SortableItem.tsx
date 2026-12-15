/*
path :           components/dnd/SortableItem.tsx
tag :            ["dnd", "sortable-item", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Wrapper "item" pour les features qui construisent leur
                 propre DnD ou qui veulent un rendu standard. Fournit :
                 - style "soulevé" (shadow + scale) quand isDragging=true ;
                 - slot dragHandle à gauche ;
                 - slot children (contenu) à droite.

                 ⚠️ Utilisation OPT-IN. Les features existantes passent leur
                 JSX directement à `renderItem` de SortableList/Grid — pas
                 besoin de SortableItem. Ce composant sert si tu veux
                 harmoniser le rendu (par ex. liste d'articles, de menus…).

flow :           props → div wrappé → dragHandle + children.

userStories :    ["*en tant que développeur je veux un wrapper d'item triable standardisé"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import type { ReactNode } from "react";

export type SortableItemProps = {
  children: ReactNode;
  dragHandle?: ReactNode;
  /** Fourni par ton hook DnD ou par SortableList (selon l'API). */
  isDragging?: boolean;
  className?: string;
};

export function SortableItem({
  children,
  dragHandle,
  isDragging,
  className,
}: SortableItemProps) {
  return (
    <div
      className={`flex items-center gap-3 rounded-md border p-3 transition-shadow ${
        isDragging ? "scale-[1.02] shadow-lg" : "shadow-none"
      } ${className ?? ""}`}
    >
      {dragHandle}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}