/*
path :           components/dnd/SortableList.tsx
tag :            ["dnd", "sortable", "list", "client", "a11y"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Wrapper liste triable (@dnd-kit). Deux variants :
                 - "default" (historique) : <li> avec bordure + fond card +
                   DragHandle automatique à gauche, contenu dans un wrapper
                   padded. Utilisé par IngredientList, AllergenList, etc.
                 - "bare" (NOUVEAU) : <li> nu (uniquement ref/style/transform
                   + opacity si dragging) → le `renderItem` reçoit
                   `handleProps` (attributes, listeners, disabled) et gère
                   LUI-MÊME le DragHandle + le layout. Utilisé par
                   MenuCategoryList et MenuItemList pour un rendu "carte"
                   sans bordure imposée.
                 Désactive le drag quand `disabled=true`. Sensors :
                 PointerSensor (distance 8px) + KeyboardSensor (a11y).

flow :           DndContext → SortableContext → useSortable par item →
                 onDragEnd(active.id, over.id) → props.onReorder(activeId, overId).
                 renderItem(item, handleProps) → ReactNode.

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
exports :        ["SortableList", "SortableListProps", "SortableHandleProps"]
useBy :          ["@/components/allergen/AllergenList.tsx", "@/components/ingredient/IngredientList.tsx", "@/components/menu-category/MenuCategoryList.tsx", "@/components/menu-item/MenuItemList.tsx"]

userStories :    ["*en tant qu'utilisateur je veux réorganiser une liste par drag & drop avec alternative clavier",
                  "*en tant que dev je veux pouvoir rendre une liste 'bare' (sans bordure ni handle auto) pour un style carte"]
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

/**
 * Props passées en 2e argument du `renderItem`. À spreader sur un
 * `<DragHandle {...handleProps.attributes} {...handleProps.listeners} disabled={handleProps.disabled} />`.
 */
export type SortableHandleProps = {
  attributes: ReturnType<typeof useSortable>["attributes"];
  listeners: ReturnType<typeof useSortable>["listeners"];
  disabled: boolean;
};

export type SortableListProps<T extends SortableItemMeta> = {
  items: T[];
  onReorder: (activeId: string, overId: string) => void | Promise<void>;
  renderItem: (item: T, handleProps: SortableHandleProps) => React.ReactNode;
  disabled?: boolean;
  className?: string;
  /** "default" (historique) : <li> avec bordure + DragHandle auto.
   *  "bare" : <li> nu, le renderItem gère tout (layout + handle). */
  variant?: "default" | "bare";
};

export function SortableList<T extends SortableItemMeta>({
  items,
  onReorder,
  renderItem,
  disabled = false,
  className,
  variant = "default",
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
        <ul className={`flex flex-col ${variant === "default" ? "gap-2" : "gap-0"} ${className ?? ""}`}>
          {items.map((item) => (
            <SortableRow
              key={item.id}
              id={item.id}
              disabled={disabled}
              variant={variant}
              renderItem={renderItem}
              item={item}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

function SortableRow<T extends SortableItemMeta>({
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

  const handleProps: SortableHandleProps = {
    attributes,
    listeners,
    disabled,
  };

  if (variant === "bare") {
    // Le renderItem gère tout (layout, handle, styles). Le <li> ne fournit
    // que le ref DnD + le feedback dragging (opacité).
    return (
      <li
        ref={setNodeRef}
        style={style}
        className={isDragging ? "z-10 opacity-70" : ""}
      >
        {renderItem(item, handleProps)}
      </li>
    );
  }

  // Variant "default" — comportement historique (bordure + handle auto).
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
        aria-label="Réorganiser"
      />
      <div className="min-w-0 flex-1 py-2 pr-3">
        {renderItem(item, handleProps)}
      </div>
    </li>
  );
}