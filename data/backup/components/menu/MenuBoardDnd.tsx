/*
path :           components/menu/MenuBoardDnd.tsx
tag :            ["menu", "item", "section", "component", "dnd",
                  "drag-drop", "ui"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Board drag & drop pour assigner des MenuItem à des
                 MenuSection. Colonnes = sections (+ « Non assignés »),
                 cartes = items. Drop d'une carte dans une colonne →
                 assignMenuItemSection(itemId, teamId, section.name).
                 Utilise @dnd-kit/core.
flow:            MenuBoardDnd({ teamId, sections, items, workspaceSlug,
                 teamSlug }) → DndContext → colonnes Droppable +
                 cartes Draggable → onDragEnd → assignMenuItemSection →
                 toast.
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/app/actions/menu/assignMenuItemSection",
                  "@/components/ui/card"]
imports:         ["react", "@dnd-kit/core", "@dnd-kit/sortable",
                  "@/app/actions/menu/assignMenuItemSection",
                  "@/components/ui/card", "sonner"]
exports:         ["MenuBoardDnd", "MenuBoardDndProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/categories/page.tsx"]

userStories:     ["*en tant que je veux assigner un plat à une catégorie par drag & drop"]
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
        <span className="truncate font-medium">{item.name}</span>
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
}: {
  id: string;
  title: string;
  items: BoardItem[];
  isOver: boolean;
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
        <h3 className="text-sm font-semibold">{title}</h3>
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

  // Mise à jour optimiste si les props changent (après router.refresh).
  React.useEffect(() => {
    setLocalItems(items);
  }, [items]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
  );

  const columns: { id: string; name: string; title: string }[] = [
    ...sections.map((s) => ({ id: s.name, name: s.name, title: s.name })),
    { id: "", name: "", title: "Non assignés" },
  ];

  const itemsByColumn = new Map<string, BoardItem[]>();
  for (const col of columns) itemsByColumn.set(col.id, []);
  for (const item of localItems) {
    const key = item.Section ?? "";
    const list = itemsByColumn.get(key) ?? [];
    list.push(item);
    itemsByColumn.set(key, list);
  }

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
    const targetSection = e.over ? String(e.over.id) : null;
    if (targetSection === null) return;

    const item = localItems.find((i) => i.id === itemId);
    if (!item) return;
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
            : "Plat retiré de sa section",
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
            key={col.id || "__none__"}
            id={col.id}
            title={col.title}
            items={itemsByColumn.get(col.id) ?? []}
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