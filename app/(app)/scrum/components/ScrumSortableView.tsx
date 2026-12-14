/*
path :           components/scrum/ScrumSortableView.tsx
tag :            ["scrum", "view", "dnd", "sortable", "view-mode", "client",
                  "generic", "hydration", "accent"]
projectId:       <UltimateBaseApp>
type :           component
generic:         true

role:            Vue générique client qui orchestre :
                 - le mode d'affichage (list / grid / kanban) via
                   useViewMode + ScrumListToolbar,
                 - le DnD vertical (list/grid) via useReorderableList +
                   DndContext + SortableContext,
                 - le rendu de chaque item via `renderItem(item)`,
                 - le kanban via `renderKanban(items)`,
                 - l'accent de bordure gauche par item via
                   `getItemAccent(item, index)` (optionnel).
                 Ne fait AUCUN appel DB direct : la persistance est
                 déléguée à onReorder et onViewModePersist.
                 Depuis cette version :
                 - DndContext reçoit un `id` DÉTERMINISTE dérivé des ids
                   des items (corrige l'hydration mismatch DndDescribedBy-N) ;
                 - prop `getItemAccent` pour colorer la bordure gauche de
                   chaque carte (ex. palette cyclique).
                 "use client" justifié : hooks DnD, useViewMode, état local.

flow:            ScrumSortableView({ items, initialMode, onReorder,
                 onViewModePersist, renderItem, renderKanban,
                 toolbarActions, toolbarChildren, allowKanban, disabled,
                 className, getItemAccent }) →
                 useViewMode → mode + setMode + pendingView
                 useReorderableList → localItems + sensors + handleDragEnd
                 stableDndId = useMemo(items → "scrum-sortable-<ids>")
                 → ScrumListToolbar (mode, onModeChange, actions) →
                 si mode==="kanban" → renderKanban(localItems)
                 sinon → <DndContext id={stableDndId} sensors onDragEnd>
                 → <SortableContext items strategy> → items.map(item, i →
                 <SortableItem id accentBorder={getItemAccent?.(item, i)}>
                 renderItem(item)</SortableItem>) → wrapper grid responsive
                 si mode==="grid".

ecosystem:       Scrum = [
                   "@/lib/scrum/types.ts",
                   "@/lib/scrum/item-colors.ts",
                   "@/lib/scrum/use-view-mode.ts",
                   "@/lib/scrum/use-reorderable-list.ts",
                   "@/app/(app)/scrum/components/SortableItem.tsx",
                   "@/app/(app)/scrum/components/ViewModeToggle.tsx",
                   "@/app/(app)/scrum/components/ScrumListToolbar.tsx",
                   "@/app/(app)/scrum/components/ScrumSortableView.tsx",
                 ]
relatedFiles:    ["@/lib/scrum/use-view-mode.ts",
                  "@/lib/scrum/use-reorderable-list.ts",
                  "@/lib/scrum/item-colors.ts",
                  "@/app/(app)/scrum/components/SortableItem.tsx",
                  "@/app/(app)/scrum/components/ScrumListToolbar.tsx"]
imports:         ["react", "@dnd-kit/core", "@dnd-kit/sortable",
                  "@/lib/scrum/types", "@/lib/scrum/use-view-mode",
                  "@/lib/scrum/use-reorderable-list",
                  "@/app/(app)/scrum/components/SortableItem",
                  "@/app/(app)/scrum/components/ScrumListToolbar", "@/lib/utils"]
exports:         ["ScrumSortableView", "ScrumSortableViewProps"]
useBy:           ["@/app/(app)/scrum/components/FeatureBoard.tsx",
                  "@/app/(app)/scrum/components/PersonaBoard.tsx",
                  "@/app/(app)/scrum/components/EpicBoard.tsx",
                  "@/app/(app)/scrum/components/UserStoryBoard.tsx",
                  "@/app/(app)/scrum/components/TaskBoard.tsx",
                  "@/app/(app)/scrum/components/SprintBoard.tsx",
                  "@/app/(app)/scrum/projects/projects-view.tsx"]

userStories:     ["*en tant qu'utilisateur je veux basculer list/grid/kanban et réordonner par DnD",
                  "*en tant que développeur je veux une vue générique réutilisable pour les 7 pages Scrum",
                  "*en tant qu'utilisateur je veux distinguer chaque carte par sa bordure colorée"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import { DndContext, type DragEndEvent } from "@dnd-kit/core";
import {
  SortableContext,
  rectSortingStrategy,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { ViewMode } from "@/lib/scrum/types";
import { useViewMode } from "@/lib/scrum/use-view-mode";
import {
  useReorderableList,
  type ReorderableItem,
} from "@/lib/scrum/use-reorderable-list";
import { SortableItem } from "@/app/(app)/scrum/components/SortableItem";
import { ScrumListToolbar } from "@/app/(app)/scrum/components/ScrumListToolbar";
import { cn } from "@/lib/utils";

export type ScrumSortableViewProps<T extends ReorderableItem> = {
  items: T[];
  initialMode: ViewMode;
  onReorder: (orderedIds: string[]) => Promise<{ ok: boolean; error?: string }>;
  onViewModePersist: (
    next: ViewMode,
  ) => Promise<{ ok: boolean; error?: string }>;
  renderItem: (item: T) => React.ReactNode;
  renderKanban?: (items: T[]) => React.ReactNode;
  toolbarActions?: React.ReactNode;
  toolbarChildren?: React.ReactNode;
  allowKanban?: boolean;
  disabled?: boolean;
  className?: string;
  /** Accent de bordure gauche par item (ex. "border-l-4 border-l-blue-500"). */
  getItemAccent?: (item: T, index: number) => string | undefined;
};

/**
 * Dérive un identifiant stable pour le DndContext à partir des ids des
 * items. Stabilise aria-describedby entre SSR et CSR (évite le mismatch
 * DndDescribedBy-N de dnd-kit). Unique par liste, déterministe.
 */
function deriveDndId<T extends ReorderableItem>(items: T[]): string {
  if (items.length === 0) return "scrum-sortable-empty";
  const ids = items.map((i) => i.id).join("-");
  return `scrum-sortable-${ids.slice(0, 64)}`;
}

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
  getItemAccent,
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

  const stableDndId = React.useMemo(
    () => deriveDndId(localItems),
    [localItems],
  );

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
        <DndContext
          id={stableDndId}
          sensors={sensors}
          onDragEnd={handleDragEndWrapped}
        >
          <SortableContext
            items={ids}
            strategy={
              mode === "grid"
                ? rectSortingStrategy
                : verticalListSortingStrategy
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
                localItems.map((item, index) => (
                  <SortableItem
                    key={item.id}
                    id={item.id}
                    disabled={disabled || pendingDnd}
                    accentBorder={getItemAccent?.(item, index)}
                  >
                    {renderItem(item)}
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
