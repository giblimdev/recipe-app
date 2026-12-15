/*
path :           components/dnd/SortableGrid.tsx
tag :            ["dnd", "sortable", "grid", "client", "a11y"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Wrapper grille triable (@dnd-kit) avec rectSortingStrategy.
                 Deux variants :
                 - "default" (historique) : <div> avec bordure + bg-card
                   + DragHandle absolute top-right. Utilisé par AllergenGrid,
                   IngredientGrid, etc.
                 - "bare" (NOUVEAU) : <div> sans bordure/bg + DragHandle
                   absolute top-right. Le renderItem(item, handleProps) gère
                   TOUT le rendu visuel de la carte. Utilisé par MenuItemGrid
                   pour laisser MenuItemCard peindre lui-même son fond coloré
                   + sa bordure (sans double border).

flow :           identique à SortableList mais grille + rect strategy +
                 variant.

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
exports :        ["SortableGrid", "SortableGridProps", "SortableHandleProps"]
useBy :          ["@/components/allergen/AllergenGrid.tsx", "@/components/ingredient/IngredientGrid.tsx", "@/components/menu-item/MenuItemGrid.tsx"]

userStories :    ["*en tant qu'utilisateur je veux réorganiser une grille de cartes par drag & drop",
                  "*en tant que dev je veux pouvoir rendre une grille 'bare' pour laisser le renderItem contrôler l'apparence"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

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

export type SortableHandleProps = {
  attributes: ReturnType<typeof useSortable>["attributes"];
  listeners: ReturnType<typeof useSortable>["listeners"];
  disabled: boolean;
};

export type SortableGridProps<T extends SortableItemMeta> = {
  items: T[];
  onReorder: (activeId: string, overId: string) => void | Promise<void>;
  renderItem: (item: T, handleProps: SortableHandleProps) => React.ReactNode;
  disabled?: boolean;
  className?: string;
  variant?: "default" | "bare";
};

export function SortableGrid<T extends SortableItemMeta>({
  items,
  onReorder,
  renderItem,
  disabled = false,
  className,
  variant = "default",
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
            <SortableCard
              key={item.id}
              id={item.id}
              disabled={disabled}
              variant={variant}
              renderItem={renderItem}
              item={item}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

function SortableCard<T extends SortableItemMeta>({
  id,
  disabled,
  variant,
  renderItem,
  item,
}: {
  id: string;
  disabled: boolean;
  variant: "default" | "bare";
  renderItem: (item: T, handleProps: SortableHandleProps) => React.ReactNode;
  item: T;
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

  const handleProps: SortableHandleProps = { attributes, listeners, disabled };

  if (variant === "bare") {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className={`relative ${isDragging ? "z-10 opacity-70" : ""}`}
      >
        <div className="absolute right-1 top-1 z-10">
          <DragHandle
            {...attributes}
            {...listeners}
            disabled={disabled}
            aria-label="Réorganiser"
          />
        </div>
        {renderItem(item, handleProps)}
      </div>
    );
  }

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
          aria-label="Réorganiser"
        />
      </div>
      {renderItem(item, handleProps)}
    </div>
  );
}