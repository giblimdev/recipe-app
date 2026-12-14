/*
path :           app/(app)/scrum/components/items/TaskItem.tsx
tag :            ["scrum", "task", "item", "presentation", "generic"]
projectId:       <UltimateBaseApp>
type:            component
generic:         true

role:            Présentation d'une Task (titre + done). Utilisé comme
                 `renderItem` de ScrumSortableView.
                 Fix overflow : le conteneur a `min-w-0 flex-1 overflow-hidden`
                 et le titre a `truncate` — un titre très long est coupé
                 avec une ellipse (…) au lieu de déborder de la carte.
                 Le titre complet reste accessible via l'attribut `title`
                 (tooltip natif au survol).
flow:            TaskItem({ task }) → ✓/○ + titre (tronqué).
ecosystem:       Scrum = [
                   "@/app/(app)/scrum/components/items/TaskItem.tsx",
                   "@/app/(app)/scrum/components/ScrumSortableView.tsx",
                 ]
relatedFiles:    ["@/lib/scrum/types.ts"]
imports:         ["@/lib/scrum/types"]
exports:         ["TaskItem", "TaskItemProps"]
useBy:           ["@/app/(app)/scrum/components/TaskBoard.tsx",
                  "@/app/(app)/scrum/projects/[projectId]/tasks/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir l'état d'une tâche",
                  "*en tant qu'utilisateur je veux que les titres longs ne débordent pas de la carte"]
status:          planned
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/

import type { Task } from "@/lib/scrum/types";

export type TaskItemProps = { task: Task };

export function TaskItem({ task }: TaskItemProps) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
      <span
        className={
          task.done
            ? "shrink-0 text-emerald-600 dark:text-emerald-400"
            : "shrink-0 text-muted-foreground"
        }
        aria-hidden
      >
        {task.done ? "✓" : "○"}
      </span>
      <span
        className={
          task.done
            ? "min-w-0 flex-1 truncate text-sm line-through"
            : "min-w-0 flex-1 truncate text-sm"
        }
        title={task.title}
      >
        {task.title}
      </span>
    </div>
  );
}
