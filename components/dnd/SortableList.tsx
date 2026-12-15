/*
path :           components/dnd/SortableList.tsx
tag :            ["dnd", "sortable", "list", "client", "a11y"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Wrapper liste triable (@dnd-kit). Rend chaque item en ligne
                 avec DragHandle à gauche, contenu fourni par renderItem.
                 Désactive le drag quand `disabled=true` (ex. tri auto actif).
                 Utilise verticalListSortingStrategy + PointerSensor avec
                 activationConstraint distance:8 (évite de drag au 1er clic) +
                 KeyboardSensor pour l'accessibilité clavier.

flow :           DndContext → SortableContext → useSortable par item →
                 onDragEnd(active.id, over.id) → props.onReorder(activeId, overId).

ecosystem :      Dnd = [
                   "@/components/dnd/DragHandle.tsx",
                   "@/components/dnd/SortableGrid.tsx",
                   "@/components/dnd/SortableList.tsx",
                   "@/lib/dnd/reorder.ts",
                   "@/lib/dnd/types.ts",
                   "@/lib/dnd/use-sortable.ts",
                 ]
relatedFiles :   ["@/components/dnd/DragHandle.tsx", "@/lib/dnd/use-sortable.ts"]
imports :        [
                   "react",
                   "@dnd-kit/core",
                   "@dnd-kit/sortable",
                   "@dnd-kit/utilities",
                   "@/components/dnd/DragHandle",
                   "@/lib/dnd/types",
                 ]
exports :        ["SortableList", "SortableListProps"]
useBy :          ["@/components/allergen/AllergenList.tsx", "@/components/ingredient/IngredientList.tsx"]

userStories :    ["*en tant qu'utilisateur je veux réorganiser une liste par drag & drop avec alternative clavier"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";
// "use client" requis : DndContext + sensors + useSortable.

import * as React from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { DragHandle } from "@/components/dnd/DragHandle";
import type { SortableItemMeta } from "@/lib/dnd/types";

export type SortableListProps<T extends SortableItemMeta> = {
  items: T[];
  onReorder: (activeId: string, overId: string) => void | Promise<void>;
  renderItem: (item: T) => React.ReactNode;
  disabled?: boolean;
  className?: string;
};

export function SortableList<T extends SortableItemMeta>({
  items,
  onReorder,
  renderItem,
  disabled = false,
  className,
}: SortableListProps<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    void onReorder(String(active.id), String(over.id));
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={items.map((i) => i.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul className={`flex flex-col gap-2 ${className ?? ""}`}>
          {items.map((item) => (
            <SortableRow key={item.id} id={item.id} disabled={disabled}>
              {renderItem(item)}
            </SortableRow>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

function SortableRow({
  id,
  disabled,
  children,
}: {
  id: string;
  disabled: boolean;
  children: React.ReactNode;
}) {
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
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-2 rounded-md border bg-card ${
        isDragging ? "z-10 opacity-70 shadow-lg" : ""
      }`}
    >
      <DragHandle
        {...attributes}
        {...listeners}
        disabled={disabled}
        aria-label="Réorganiser cet allergène"
      />
      <div className="min-w-0 flex-1 py-2 pr-3">{children}</div>
    </li>
  );
}