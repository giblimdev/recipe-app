/*
path :           components/scrum/items/TaskItem.tsx
tag :            ["scrum", "task", "item", "presentation", "generic"]
projectId:       <UltimateBaseApp>
type:            component
generic:         true

role:            Présentation d'une Task (titre + done). Utilisé comme
                 `renderItem` de ScrumSortableView.

flow:            TaskItem({ task }) → ✓/○ + titre.

ecosystem:       Scrum = [
                   "@/components/scrum/items/TaskItem.tsx",
                   "@/components/scrum/ScrumSortableView.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/tasks/page.tsx",
                 ]
relatedFiles:    ["@/lib/scrum/types.ts"]
imports:         ["@/lib/scrum/types"]
exports:         ["TaskItem", "TaskItemProps"]
useBy:           ["@/app/(app)/scrum/projects/[projectId]/tasks/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir l'état d'une tâche"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import type { Task } from "@/lib/scrum/types";

export type TaskItemProps = { task: Task };

export function TaskItem({ task }: TaskItemProps) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={
          task.done
            ? "text-emerald-600 dark:text-emerald-400"
            : "text-muted-foreground"
        }
        aria-hidden
      >
        {task.done ? "✓" : "○"}
      </span>
      <span className={task.done ? "text-sm line-through" : "text-sm"}>
        {task.title}
      </span>
    </div>
  );
}
