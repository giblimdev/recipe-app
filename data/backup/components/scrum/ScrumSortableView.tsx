/*
path :           components/scrum/ScrumSortableView.tsx
tag :            ["scrum", "view", "dnd", "sortable", "view-mode", "client", "generic"]
projectId:       <UltimateBaseApp>
type:            component
generic:         true

role:            Vue générique client qui orchestre :
                 - le mode d'affichage (list / grid / kanban) via
                   useViewMode + ViewModeToggle + ScrumListToolbar,
                 - le DnD vertical (list/grid) via useReorderableList
                   + DndContext + SortableContext,
                 - le rendu de chaque item via `renderItem(item, dragHandle)`
                   (le parent décide de la présentation),
                 - le kanban via `renderKanban(items)` (le parent décide
                   des colonnes / du rendu).
                 Ne fait AUCUN appel DB direct : la persistance est
                 déléguée à `onReorder` (Server Action) et `onViewModePersist`
                 (Server Action).
                 "use client" justifié : hooks DnD, useViewMode, état local.

flow:            ScrumSortableView({ items, initialMode, onReorder,
                 onViewModePersist, renderItem, renderKanban, toolbarActions,
                 allowKanban, disabled }) →
                 useViewMode → mode + setMode + pendingView
                 useReorderableList → localItems + sensors + handleDragEnd
                 → ScrumListToolbar (mode, onModeChange, actions) →
                 si mode==="kanban" → renderKanban(localItems)
                 sinon → <DndContext sensors onDragEnd> →
                 <SortableContext items={ids}
                 strategy={mode==="grid" ?
                 rectSortingStrategy : verticalListSortingStrategy}> →
                 items.map(item → renderItem(item, <SortableItem id>)) →
                 si mode==="grid" → wrapper grid responsive.

ecosystem:       Scrum = [
                   "@/lib/scrum/types.ts",
                   "@/lib/scrum/use-view-mode.ts",
                   "@/lib/scrum/use-reorderable-list.ts",
                   "@/components/scrum/SortableItem.tsx",
                   "@/components/scrum/ViewModeToggle.tsx",
                   "@/components/scrum/ScrumListToolbar.tsx",
                   "@/components/scrum/ScrumSortableView.tsx",
                 ]
relatedFiles:    ["@/lib/scrum/use-view-mode.ts",
                  "@/lib/scrum/use-reorderable-list.ts",
                  "@/components/scrum/SortableItem.tsx",
                  "@/components/scrum/ScrumListToolbar.tsx"]
imports:         ["react", "@dnd-kit/core", "@dnd-kit/sortable",
                  "@/lib/scrum/types", "@/lib/scrum/use-view-mode",
                  "@/lib/scrum/use-reorderable-list",
                  "@/components/scrum/SortableItem",
                  "@/components/scrum/ScrumListToolbar", "@/lib/utils"]
exports:         ["ScrumSortableView", "ScrumSortableViewProps"]
useBy:           ["@/app/(app)/scrum/projects/page.tsx",
                  "@/app/(app)/scrum/projects/[projectId]/features/page.tsx",
                  "@/app/(app)/scrum/projects/[projectId]/personas/page.tsx",
                  "@/app/(app)/scrum/projects/[projectId]/epics/page.tsx",
                  "@/app/(app)/scrum/projects/[projectId]/us/page.tsx",
                  "@/app/(app)/scrum/projects/[projectId]/tasks/page.tsx",
                  "@/app/(app)/scrum/projects/[projectId]/sprints/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux basculer list/grid/kanban et réordonner par DnD",
                  "*en tant que développeur je veux une vue générique réutilisable pour les 7 pages Scrum"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import {
  DndContext,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  rectSortingStrategy,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { ViewMode } from "@/lib/scrum/types";
import { useViewMode } from "@/lib/scrum/use-view-mode";
import { useReorderableList, type ReorderableItem } from "@/lib/scrum/use-reorderable-list";
import { SortableItem } from "@/components/scrum/SortableItem";
import { ScrumListToolbar } from "@/components/scrum/ScrumListToolbar";
import { cn } from "@/lib/utils";

export type ScrumSortableViewProps<T extends ReorderableItem> = {
  items: T[];
  initialMode: ViewMode;
  onReorder: (orderedIds: string[]) => Promise<{ ok: boolean; error?: string }>;
  onViewModePersist: (next: ViewMode) => Promise<{ ok: boolean; error?: string }>;
  renderItem: (item: T, dragHandle: React.ReactNode) => React.ReactNode;
  renderKanban?: (items: T[]) => React.ReactNode;
  toolbarActions?: React.ReactNode;
  toolbarChildren?: React.ReactNode;
  allowKanban?: boolean;
  disabled?: boolean;
  className?: string;
};

export function ScrumSortableView<T extends ReorderableItem>({
  items,
  initialMode,
  onReorder,
  onViewModePersist,
  renderItem,
  renderKanban,
  toolbarActions,
  toolbarChildren,
  allowKanban = false,
  disabled,
  className,
}: ScrumSortableViewProps<T>) {
  const allowedModes = React.useMemo<readonly ViewMode[]>(
    () => (allowKanban ? ["list", "grid", "kanban"] : ["list", "grid"]),
    [allowKanban],
  );

  const {
    mode,
    setMode,
    pending: pendingView,
  } = useViewMode({
    initialMode,
    onPersist: onViewModePersist,
    allowed: allowedModes,
  });

  const {
    localItems,
    sensors,
    handleDragEnd,
    pending: pendingDnd,
  } = useReorderableList({
    items,
    onPersist: onReorder,
    disabled: disabled || mode === "kanban",
  });

  const handleDragEndWrapped = React.useCallback(
    async (event: DragEndEvent) => {
      await handleDragEnd(event);
    },
    [handleDragEnd],
  );

  const ids = localItems.map((i) => i.id);

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <ScrumListToolbar
        mode={mode}
        onModeChange={setMode}
        modes={allowedModes}
        actions={toolbarActions}
        disabled={pendingView || pendingDnd}
      >
        {toolbarChildren}
      </ScrumListToolbar>

      {mode === "kanban" && renderKanban ? (
        renderKanban(localItems)
      ) : (
        <DndContext sensors={sensors} onDragEnd={handleDragEndWrapped}>
          <SortableContext
            items={ids}
            strategy={
              mode === "grid" ? rectSortingStrategy : verticalListSortingStrategy
            }
          >
            <div
              className={cn(
                mode === "grid"
                  ? "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
                  : "flex flex-col gap-2",
              )}
            >
              {localItems.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Aucun élément pour l&apos;instant.
                </p>
              ) : (
                localItems.map((item) => (
                  <SortableItem
                    key={item.id}
                    id={item.id}
                    disabled={disabled || pendingDnd}
                  >
                    {renderItem(item, null)}
                  </SortableItem>
                ))
              )}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}