/*
path :           components/dnd/DragHandle.tsx
tag :            ["dnd", "drag-handle", "ui", "a11y", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Poignée de drag réutilisable : bouton 44×44 avec icône
                 GripVertical (Lucide). Props attributs/listeners de
                 useSortable (optionnels — utilisable standalone pour des
                 cas custom). Disabled → grisée + non focusable + aria-disabled.
                 aria-label par défaut « Réorganiser », surchargeable.

flow :           (props) → <button type="button"> avec icône.

ecosystem :      Dnd = [
                   "@/components/dnd/DragHandle.tsx",
                   "@/components/dnd/SortableGrid.tsx",
                   "@/components/dnd/SortableList.tsx",
                   "@/lib/dnd/reorder.ts",
                   "@/lib/dnd/types.ts",
                   "@/lib/dnd/use-sortable.ts",
                 ]
relatedFiles :   ["@/components/dnd/SortableList.tsx", "@/components/dnd/SortableGrid.tsx"]
imports :        ["react", "lucide-react"]
exports :        ["DragHandle", "DragHandleProps"]
useBy :          ["@/components/dnd/SortableList.tsx", "@/components/dnd/SortableGrid.tsx"]

userStories :    ["*en tant qu'utilisateur je veux une poignée de drag accessible au clavier et au tactile"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";
// "use client" requis : composant interactif.

import * as React from "react";
import { GripVertical } from "lucide-react";

export type DragHandleProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  disabled?: boolean;
  ariaLabel?: string;
};

export function DragHandle({
  disabled = false,
  ariaLabel = "Réorganiser",
  className,
  children,
  ...rest
}: DragHandleProps) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40 ${
        className ?? ""
      }`}
      {...rest}
    >
      {children ?? <GripVertical className="size-4" aria-hidden="true" />}
    </button>
  );
}