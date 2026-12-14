/*
path :           components/scrum/SortableItem.tsx
tag :            ["scrum", "dnd", "sortable", "item", "client", "generic"]
projectId:       <UltimateBaseApp>
type:            component
generic:         true

role:            Wrapper client réutilisable pour un élément triable
                 (dnd-kit). Affiche une poignée de drag (GripVertical,
                 lucide-react) à gauche du contenu. Expose ses enfants
                 tels quels, sans imposer de layout. Gère le style
                 pendant le drag (opacité, curseur) et les attributs
                 d'accessibilité (role="button", aria-describedby posés
                 par dnd-kit).
                 "use client" justifié : useSortable (hook client),
                 listeners/attributes.

flow:            SortableItem({ id, disabled?, children, className? }) →
                 useSortable({ id, disabled }) → transform/transition →
                 <div ref={setNodeRef} style> → poignée <button
                 {...listeners} {...attributes}> + children.
 
ecosystem:       Scrum = [
                   "@/components/scrum/SortableItem.tsx",
                   "@/lib/scrum/use-reorderable-list.ts",
                   "@/components/scrum/ScrumSortableView.tsx",
                 ]
relatedFiles:    ["@/lib/scrum/use-reorderable-list.ts"]
imports:         ["react", "@dnd-kit/sortable", "@dnd-kit/utilities",
                  "lucide-react", "@/lib/utils"]
exports:         ["SortableItem", "SortableItemProps"]
useBy:           ["@/components/scrum/ScrumSortableView.tsx"]

userStories:     ["*en tant qu'utilisateur je veux une poignée de glisser-déposer sur chaque élément"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";

export type SortableItemProps = {
  id: string;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
};

export function SortableItem({
  id,
  disabled,
  children,
  className,
}: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-start gap-2 rounded-md border border-border/60 bg-card p-2",
        isDragging && "ring-2 ring-primary/40",
        className,
      )}
    >
      <button
        type="button"
        aria-label="Déplacer"
        className={cn(
          "mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors",
          disabled
            ? "cursor-default opacity-40"
            : "cursor-grab hover:bg-muted hover:text-foreground",
        )}
        disabled={disabled}
        {...listeners}
        {...attributes}
      >
        <GripVertical className="size-4" aria-hidden />
      </button>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
