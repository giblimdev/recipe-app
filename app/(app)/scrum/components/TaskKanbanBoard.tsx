/*
path :           app/(app)/scrum/components/TaskKanbanBoard.tsx
tag :            ["scrum", "kanban", "task", "client", "dnd"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Vue kanban des Tasks, colonnes = À faire / Terminé
                 (done = false / true). Réutilise DndBoard.
                 Le truncate des titres longs est géré DANS DndBoard
                 (SortableItem a min-w-0 overflow-hidden + truncate sur
                 le label depuis le dernier patch), donc AUCUN renderItem
                 n'est nécessaire ici.
                 Le déplacement de statut n'est pas persisté ici (à
                 implémenter via updateTask dans une itération dédiée).
                 Le DnD vertical reste actif via ScrumSortableView.
                 "use client" justifié : DndBoard est client.

flow:            TaskKanbanBoard({ tasks }) → colonnes TODO/DONE → items
                 DndItem[] → <DndBoard onMove onReorder /> (no-op).

ecosystem:       Scrum = [
                   "@/app/(app)/scrum/components/TaskKanbanBoard.tsx",
                   "@/app/(app)/scrum/components/DndBoard.tsx",
                   "@/lib/scrum/types.ts",
                 ]
relatedFiles:    ["@/app/(app)/scrum/components/DndBoard.tsx",
                  "@/lib/scrum/types.ts"]
imports:         ["react",
                  "@/app/(app)/scrum/components/DndBoard",
                  "@/lib/scrum/types"]
exports:         ["TaskKanbanBoard", "TaskKanbanBoardProps"]
useBy:           ["@/app/(app)/scrum/projects/[projectId]/tasks/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir mes tâches en colonnes par état"]
status:          planned
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import {
  DndBoard,
  type DndColumn,
  type DndItem,
} from "@/app/(app)/scrum/components/DndBoard";
import type { Task } from "@/lib/scrum/types";

const COLUMNS: DndColumn[] = [
  { id: "OPEN", label: "À faire" },
  { id: "DONE", label: "Terminé" },
];

export type TaskKanbanBoardProps = { tasks: Task[] };

export function TaskKanbanBoard({ tasks }: TaskKanbanBoardProps) {
  const items = React.useMemo<DndItem[]>(
    () =>
      tasks
        .slice()
        .sort((a, b) => a.position - b.position)
        .map((t) => ({
          id: t.id,
          label: t.title,
          columnId: t.done ? "DONE" : "OPEN",
        })),
    [tasks],
  );

  return (
    <DndBoard
      items={items}
      columns={COLUMNS}
      onMove={async () => {
        /* Déplacement de statut : à implémenter via updateTask. */
      }}
      onReorder={async () => {
        /* Réordonnancement intra-colonne : géré par ScrumSortableView. */
      }}
    />
  );
}