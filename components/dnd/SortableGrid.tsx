/*
path :           components/dnd/SortableGrid.tsx
tag :            ["dnd", "sortable", "grid", "client", "a11y"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Wrapper grille triable (@dnd-kit) avec rectSortingStrategy.
                 Chaque carte porte une DragHandle positionnée en haut à droite
                 en superposition (absolute) pour ne pas casser la mise en page.
                 Grille responsive : 1 col mobile, 2 sm, 3 lg.

flow :           identique à SortableList mais grille + rect strategy.

ecosystem :      Dnd = [
                   "@/components/dnd/DragHandle.tsx",
                   "@/components/dnd/SortableGrid.tsx",
                   "@/components/dnd/SortableList.tsx",
                   "@/lib/dnd/reorder.ts",
                   "@/lib/dnd/types.ts",
                   "@/lib/dnd/use-sortable.ts",
                 ]
relatedFiles :   ["@/components/dnd/DragHandle.tsx", "@/components/dnd/SortableList.tsx"]
imports :        [
                   "react",
                   "@dnd-kit/core",
                   "@dnd-kit/sortable",
                   "@dnd-kit/utilities",
                   "@/components/dnd/DragHandle",
                   "@/lib/dnd/types",
                 ]
exports :        ["SortableGrid", "SortableGridProps"]
useBy :          ["@/components/allergen/AllergenGrid.tsx"]

userStories :    ["*en tant qu'utilisateur je veux réorganiser une grille de cartes par drag & drop"]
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
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { DragHandle } from "@/components/dnd/DragHandle";
import type { SortableItemMeta } from "@/lib/dnd/types";

export type SortableGridProps<T extends SortableItemMeta> = {
  items: T[];
  onReorder: (activeId: string, overId: string) => void | Promise<void>;
  renderItem: (item: T) => React.ReactNode;
  disabled?: boolean;
  className?: string;
};

export function SortableGrid<T extends SortableItemMeta>({
  items,
  onReorder,
  renderItem,
  disabled = false,
  className,
}: SortableGridProps<T>) {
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
        strategy={rectSortingStrategy}
      >
        <div
          className={`grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 ${
            className ?? ""
          }`}
        >
          {items.map((item) => (
            <SortableCard key={item.id} id={item.id} disabled={disabled}>
              {renderItem(item)}
            </SortableCard>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

function SortableCard({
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
    <div
      ref={setNodeRef}
      style={style}
      className={`relative rounded-md border bg-card ${
        isDragging ? "z-10 opacity-70 shadow-lg" : ""
      }`}
    >
      <div className="absolute right-1 top-1 z-10">
        <DragHandle
          {...attributes}
          {...listeners}
          disabled={disabled}
          aria-label="Réorganiser cet allergène"
        />
      </div>
      {children}
    </div>
  );
}