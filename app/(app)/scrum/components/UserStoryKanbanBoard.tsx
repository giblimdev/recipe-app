/*
path :           components/scrum/UserStoryKanbanBoard.tsx
tag :            ["scrum", "kanban", "user-story", "us", "client", "dnd"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Vue kanban des User Stories, colonnes = StoryStatus
                 (TODO | DOING | DONE). Réutilise DndBoard (dnd-kit) et
                 les Server Actions de dnd.ts (moveUserStoryToEpic /
                 moveUserStoryToSprint ne conviennent pas ici : on change
                 le STATUT, pas la colonne parente). Pour rester dans les
                 Server Actions existantes sans en inventer une nouvelle,
                 cette vue est en LECTURE SEULE côté déplacement : elle
                 affiche les colonnes mais ne persiste pas de move de 
                 statut (à implémenter dans une action updateUserStory
                 dédiée quand le besoin sera confirmé). Le DnD vertical
                 reste actif via ScrumSortableView en mode list/grid.
                 "use client" justifié : DndBoard est client.

flow:            UserStoryKanbanBoard({ userStories }) → colonnes
                 TODO/DOING/DONE → items DndItem[] → <DndBoard
                 onMove={async () => {}} onReorder={async () => {}} />.
                 ⚠️ Le DnD inter-colonnes de STATUT n'est pas persisté
                 ici (voir note). Le tri visuel respecte position.

ecosystem:       Scrum = [
                   "@/components/scrum/UserStoryKanbanBoard.tsx",
                   "@/components/scrum/DndBoard.tsx",
                   "@/lib/scrum/types.ts",
                 ]
relatedFiles:    ["@/app/(app)/scrum/components/DndBoard.tsx",
                  "@/lib/scrum/types.ts"]
imports:         ["react", "@/app/(app)/scrum/components/DndBoard",
                  "@/lib/scrum/types"]
exports:         ["UserStoryKanbanBoard", "UserStoryKanbanBoardProps"]
useBy:           ["@/app/(app)/scrum/projects/[projectId]/us/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir mes US en colonnes par statut"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import {
  DndBoard,
  type DndColumn,
  type DndItem,
} from "@/app/(app)/scrum/components/DndBoard";
import type { UserStory } from "@/lib/scrum/types";

const COLUMNS: DndColumn[] = [
  { id: "TODO", label: "À faire" },
  { id: "DOING", label: "En cours" },
  { id: "DONE", label: "Terminé" },
];

export type UserStoryKanbanBoardProps = {
  userStories: UserStory[];
};

export function UserStoryKanbanBoard({
  userStories,
}: UserStoryKanbanBoardProps) {
  const items = React.useMemo<DndItem[]>(
    () =>
      userStories
        .slice()
        .sort((a, b) => a.position - b.position)
        .map((u) => ({
          id: u.id,
          label: u.title,
          description: `${u.priority} · ${u.storyPoints ?? 0} pts`,
          columnId: u.status,
        })),
    [userStories],
  );

  return (
    <DndBoard
      items={items}
      columns={COLUMNS}
      onMove={async () => {
        /* Déplacement de statut : à implémenter via updateUserStory.
           En attendant, aucun déplacement persisté depuis le kanban. */
      }}
      onReorder={async () => {
        /* Réordonnancement intra-colonne : géré par ScrumSortableView
           en modes list/grid. Rien à faire ici. */
      }}
    />
  );
}
