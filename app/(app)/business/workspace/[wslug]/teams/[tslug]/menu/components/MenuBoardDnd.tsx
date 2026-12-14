/*
path :           components/menu/MenuBoardDnd.tsx
tag :            ["menu", "item", "section", "component", "dnd",
                  "drag-drop", "ui"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Board drag & drop pour assigner des MenuItem à des
                 MenuSection. Colonnes = sections existantes + une seule
                 colonne « Sans catégorie » qui regroupe les items avec
                 Section vide/null OU Section inconnue (comparaison
                 normalisée trim + lowercase + sans accents). Déposer un
                 plat dans « Sans catégorie » le désassigne (Section = "").
flow:            MenuBoardDnd({ teamId, sections, items }) → DndContext →
                 colonnes Droppable + cartes Draggable → onDragEnd →
                 assignMenuItemSection → toast.
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/app/actions/menu/assignMenuItemSection"]
imports:         ["react", "@dnd-kit/core",
                  "@/app/actions/menu/assignMenuItemSection", "sonner"]
exports:         ["MenuBoardDnd", "MenuBoardDndProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/categories/page.tsx"]

userStories:     ["*en tant que je veux assigner un plat à une catégorie par drag & drop",
                  "*en tant que je veux voir les plats non assignés dans une seule colonne"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
"use client";

import * as React from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { assignMenuItemSection } from "@/app/actions/menu/assignMenuItemSection";
import { toast } from "sonner";

export type BoardSection = {
  id: string;
  name: string;
};

export type BoardItem = {
  id: string;
  name: string;
  Section: string | null;
  isAvailable: boolean;
};

export type MenuBoardDndProps = {
  teamId: string;
  sections: BoardSection[];
  items: BoardItem[];
};

// Colonne unique pour les items non assignés ou orphelins.
const UNCATEGORIZED_COLUMN = "__uncategorized__";

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function DraggableItem({ item }: { item: BoardItem }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: item.id });

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`cursor-grab rounded-md border bg-background p-2 text-sm shadow-sm transition ${
        isDragging ? "opacity-50" : "hover:border-foreground/30"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="truncate font-medium">{item.name}</span>
          {item.Section ? (
            <span className="ml-1 font-mono text-[10px] text-muted-foreground">
              /{item.Section}
            </span>
          ) : null}
        </div>
        {!item.isAvailable ? (
          <span className="shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
            Rupture
          </span>
        ) : null}
      </div>
    </div>
  );
}

function DroppableColumn({
  id,
  title,
  items,
  isOver,
  description,
}: {
  id: string;
  title: string;
  items: BoardItem[];
  isOver: boolean;
  description?: string;
}) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`flex min-h-[120px] flex-col gap-2 rounded-lg border p-3 transition ${
        isOver
          ? "border-foreground/40 bg-muted/40"
          : "border-border bg-muted/10"
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          {description ? (
            <p className="text-[10px] text-muted-foreground">{description}</p>
          ) : null}
        </div>
        <span className="text-xs text-muted-foreground">
          {items.length} plat{items.length > 1 ? "s" : ""}
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        {items.length === 0 ? (
          <p className="text-xs italic text-muted-foreground/70">
            Déposez un plat ici
          </p>
        ) : (
          items.map((item) => <DraggableItem key={item.id} item={item} />)
        )}
      </div>
    </div>
  );
}

export function MenuBoardDnd({ teamId, sections, items }: MenuBoardDndProps) {
  const [localItems, setLocalItems] = React.useState(items);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [overId, setOverId] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
  );

  // Map normalisée : nom normalisé → nom exact de la section.
  const sectionByNormalized = new Map<string, string>();
  for (const s of sections) {
    sectionByNormalized.set(normalize(s.name), s.name);
  }

  const itemsByColumn = new Map<string, BoardItem[]>();
  for (const s of sections) itemsByColumn.set(s.name, []);
  itemsByColumn.set(UNCATEGORIZED_COLUMN, []);

  for (const item of localItems) {
    const raw = item.Section ?? "";
    const norm = normalize(raw);
    if (norm === "") {
      // Section vide/null → Sans catégorie
      itemsByColumn.get(UNCATEGORIZED_COLUMN)!.push(item);
    } else if (sectionByNormalized.has(norm)) {
      // Section connue → colonne de la section
      const exactName = sectionByNormalized.get(norm)!;
      itemsByColumn.get(exactName)!.push(item);
    } else {
      // Section inconnue → Sans catégorie
      itemsByColumn.get(UNCATEGORIZED_COLUMN)!.push(item);
    }
  }

  const uncategorizedItems = itemsByColumn.get(UNCATEGORIZED_COLUMN) ?? [];

  const columns: {
    id: string;
    title: string;
    description?: string;
    items: BoardItem[];
  }[] = [
    ...sections.map((s) => ({
      id: s.name,
      title: s.name,
      items: itemsByColumn.get(s.name) ?? [],
    })),
    {
      id: UNCATEGORIZED_COLUMN,
      title: "Sans catégorie",
      description: "Section vide ou inconnue — déposez ici pour désassigner",
      items: uncategorizedItems,
    },
  ];

  const handleDragStart = (e: DragStartEvent) => {
    setActiveId(String(e.active.id));
  };

  const handleDragOver = (e: DragEndEvent | { over: DragEndEvent["over"] }) => {
    setOverId(e.over ? String(e.over.id) : null);
  };

  const handleDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    setOverId(null);
    const itemId = String(e.active.id);
    const targetColumn = e.over ? String(e.over.id) : null;
    if (targetColumn === null) return;

    const item = localItems.find((i) => i.id === itemId);
    if (!item) return;

    // « Sans catégorie » → on désassigne (Section = "").
    const targetSection =
      targetColumn === UNCATEGORIZED_COLUMN ? "" : targetColumn;

    const current = item.Section ?? "";
    if (current === targetSection) return;

    // Mise à jour optimiste
    setLocalItems((prev) =>
      prev.map((i) =>
        i.id === itemId ? { ...i, Section: targetSection || null } : i,
      ),
    );

    startTransition(async () => {
      const result = await assignMenuItemSection({
        id: itemId,
        teamId,
        sectionName: targetSection,
      });
      if (!result.ok) {
        // rollback
        setLocalItems((prev) =>
          prev.map((i) =>
            i.id === itemId ? { ...i, Section: current || null } : i,
          ),
        );
        toast.error(result.error);
      } else {
        toast.success(
          targetSection
            ? `Plat assigné à « ${targetSection} »`
            : "Plat retiré de sa catégorie",
        );
      }
    });
  };

  const activeItem = activeId
    ? localItems.find((i) => i.id === activeId) ?? null
    : null;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={() => {
        setActiveId(null);
        setOverId(null);
      }}
    >
      <div
        className={`grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 ${
          pending ? "opacity-70" : ""
        }`}
      >
        {columns.map((col) => (
          <DroppableColumn
            key={col.id}
            id={col.id}
            title={col.title}
            description={col.description}
            items={col.items}
            isOver={overId === col.id}
          />
        ))}
      </div>

      <DragOverlay>
        {activeItem ? (
          <div className="cursor-grabbing rounded-md border bg-background p-2 text-sm shadow-lg">
            {activeItem.name}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}