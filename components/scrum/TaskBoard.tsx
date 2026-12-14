/*
path :           components/scrum/TaskBoard.tsx
tag :            ["scrum", "task", "board", "crud", "client", "json",
                  "view-mode", "dnd", "kanban", "colors", "duplicate"]
projectId:       <UltimateBaseApp>
type :           component
generic:         false

role:            Board CRUD des tâches d'un projet Scrum. Composant client.
                 Formulaire ajout, toggle done, suppression, DUPLICATION,
                 JsonEditor permissif, toolbar sticky + DnD vertical
                 (list/grid) + vue kanban (À faire / Terminé) via
                 ScrumSortableView branché sur reorderTasks + persistance
                 du mode via updateViewMode. Depuis cette version : plus
                 de state local `tasks` ni de useEffect de synchronisation
                 (React 19 : setState dans un effect = render en cascade).
                 Le rendu lit directement `initialTasks` ; après chaque
                 mutation, `router.refresh()` remonte le composant avec
                 les nouvelles props. Conserve intégralement le CRUD et
                 le JsonEditor existants. Reçoit userStories pour le
                 select de rattachement. Chaque carte reçoit une couleur
                 cyclique stable (via itemColorById(task.id), hash sur
                 l'id) — bordure gauche épaisse colorée.
                 NOUVEAU : bouton « Dupliquer » (icône Copy, hover
                 sky/blue, non destructif donc sans confirmation) à
                 côté du bouton Supprimer. La duplication appelle
                 duplicateTask côté serveur puis router.refresh() ;
                 la copie garde le même usId, passe à done=false, et
                 reçoit un titre suffixé (copie) / (copie N).
                 "use client" justifié : handlers, DndContext via
                 ScrumSortableView.

flow:            TaskBoard({ scrumId, initialTasks, userStories, mode,
                 onViewModePersist }) → formulaire ajout → addTask →
                 router.refresh() (remonte avec nouvelles props) →
                 ScrumSortableView (items=initialTasks,
                 renderItem=TaskItem + bordure colorée, allowKanban,
                 renderKanban=TaskKanbanBoard) → DnD → reorderTasks →
                 router.refresh() → toggle done → updateTask →
                 suppression → removeTask → duplication →
                 duplicateTask → router.refresh() → JsonEditor →
                 onApply → boucle add/update → router.refresh().

ecosystem:       Scrum = [
                   "@/app/(app)/scrum/actions/epic.ts",
                   "@/app/(app)/scrum/actions/feature.ts",
                   "@/app/(app)/scrum/actions/persona.ts",
                   "@/app/(app)/scrum/actions/project.ts",
                   "@/app/(app)/scrum/actions/sprint.ts",
                   "@/app/(app)/scrum/actions/task.ts",
                   "@/app/(app)/scrum/actions/us.ts",
                   "@/app/(app)/scrum/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/edit/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/epics/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/features/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/personas/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/project-detail-content.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/sprints/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/tasks/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/us/page.tsx",
                   "@/app/(app)/scrum/projects/new/page.tsx",
                   "@/app/(app)/scrum/projects/page.tsx",
                   "@/components/scrum/EpicBoard.tsx",
                   "@/components/scrum/FeatureBoard.tsx",
                   "@/components/scrum/JsonEditor.tsx",
                   "@/components/scrum/PersonaBoard.tsx",
                   "@/components/scrum/ProjectForm.tsx",
                   "@/components/scrum/ProjectSummaryCard.tsx",
                   "@/components/scrum/ScrumSortableView.tsx",
                   "@/components/scrum/SortableItem.tsx",
                   "@/components/scrum/SprintBoard.tsx",
                   "@/components/scrum/TaskBoard.tsx",
                   "@/components/scrum/TaskKanbanBoard.tsx",
                   "@/components/scrum/UserStoryBoard.tsx",
                   "@/components/scrum/ViewModeToggle.tsx",
                   "@/components/scrum/items/TaskItem.tsx",
                   "@/lib/scrum/access.ts",
                   "@/lib/scrum/defaults.ts",
                   "@/lib/scrum/item-colors.ts",
                   "@/lib/scrum/json-io.ts",
                   "@/lib/scrum/mutations.ts",
                   "@/lib/scrum/queries.ts",
                   "@/lib/scrum/schema.ts",
                   "@/lib/scrum/types.ts",
                   "@/lib/scrum/use-reorderable-list.ts",
                   "@/lib/scrum/use-view-mode.ts",
                   "@/lib/scrum/view-mode.ts",
                 ]
relatedFiles:    ["@/app/(app)/scrum/actions/task.ts",
                  "@/app/(app)/scrum/components/ScrumSortableView.tsx",
                  "@/app/(app)/scrum/components/items/TaskItem.tsx",
                  "@/app/(app)/scrum/components/TaskKanbanBoard.tsx",
                  "@/lib/scrum/item-colors.ts",
                  "@/lib/scrum/schema.ts",
                  "@/lib/scrum/types.ts",
                  "@/lib/utils.ts"]
imports:         ["react", "next/navigation", "lucide-react",
                  "@/app/(app)/scrum/actions/task",
                  "@/lib/scrum/types", "@/lib/scrum/schema",
                  "@/lib/scrum/item-colors", "@/lib/utils",
                  "@/app/(app)/scrum/components/JsonEditor",
                  "@/app/(app)/scrum/components/ScrumSortableView",
                  "@/app/(app)/scrum/components/items/TaskItem",
                  "@/app/(app)/scrum/components/TaskKanbanBoard",
                  "@/components/ui/button", "@/components/ui/input",
                  "@/components/ui/label", "@/components/ui/card",
                  "@/components/ui/select"]
exports:         ["TaskBoard", "TaskBoardProps"]
useBy:           ["@/app/(app)/scrum/projects/[projectId]/tasks/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux gérer les tâches d'un projet",
                  "*en tant qu'utilisateur je veux basculer list/grid/kanban et réordonner par DnD",
                  "*en tant qu'utilisateur je veux ajouter des tâches en collant un JSON simplifié",
                  "*en tant qu'utilisateur je veux distinguer chaque tâche par sa bordure colorée",
                  "*en tant qu'utilisateur je veux dupliquer une tâche en un clic"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Check, Copy } from "lucide-react";
import {
  addTask,
  updateTask,
  removeTask,
  duplicateTask,
  reorderTasks,
} from "@/app/(app)/scrum/actions/task";
import type { Task, UserStory, ViewMode } from "@/lib/scrum/types";
import { taskImportArraySchema, type TaskImport } from "@/lib/scrum/schema";
import { itemColorById } from "@/lib/scrum/item-colors";
import { cn } from "@/lib/utils";
import { JsonEditor } from "@/app/(app)/scrum/components/JsonEditor";
import { ScrumSortableView } from "@/app/(app)/scrum/components/ScrumSortableView";
import { TaskItem } from "@/app/(app)/scrum/components/items/TaskItem";
import { TaskKanbanBoard } from "@/app/(app)/scrum/components/TaskKanbanBoard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type TaskBoardProps = {
  scrumId: string;
  initialTasks: Task[];
  userStories: UserStory[];
  mode: ViewMode;
  onViewModePersist: (
    next: ViewMode,
  ) => Promise<{ ok: boolean; error?: string }>;
};

export function TaskBoard({
  scrumId,
  initialTasks,
  userStories,
  mode,
  onViewModePersist,
}: TaskBoardProps) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [newTitle, setNewTitle] = React.useState("");
  const [newUsId, setNewUsId] = React.useState<string>("__none__");

  const run = async (fn: () => Promise<{ ok: boolean; error?: string }>) => {
    setPending(true);
    setError(null);
    try {
      const result = await fn();
      if (!result.ok) {
        setError(result.error ?? "Une erreur est survenue.");
        return;
      }
      router.refresh();
    } finally {
      setPending(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await run(() =>
      addTask({
        scrumId,
        data: {
          title: newTitle.trim(),
          usId: newUsId === "__none__" ? null : newUsId,
        },
      }),
    );
    setNewTitle("");
    setNewUsId("__none__");
  };

  const toggleDone = async (task: Task) => {
    await run(() =>
      updateTask({
        scrumId,
        taskId: task.id,
        patch: { done: !task.done },
      }),
    );
  };

  const handleRemove = async (taskId: string) => {
    await run(() => removeTask({ scrumId, entity: "task", entityId: taskId }));
  };

  const handleDuplicate = async (taskId: string) => {
    await run(() => duplicateTask({ scrumId, taskId }));
  };

  const handleJsonApply = async (parsed: unknown) => {
    const list = Array.isArray(parsed) ? (parsed as TaskImport[]) : [];
    setPending(true);
    setError(null);
    try {
      for (const item of list) {
        const exists = item.id
          ? initialTasks.some((t) => t.id === item.id)
          : false;
        if (exists && item.id) {
          await updateTask({
            scrumId,
            taskId: item.id,
            patch: {
              title: item.title,
              usId: item.usId,
              done: item.done,
            },
          });
        } else {
          await addTask({
            scrumId,
            data: {
              title: item.title,
              usId: item.usId,
              done: item.done,
            },
          });
        }
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur JSON.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {error && (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 p-2 text-xs text-destructive">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Ajouter une tâche</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="task-title">Titre</Label>
              <Input
                id="task-title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                disabled={pending}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>User Story</Label>
              <Select
                value={newUsId}
                onValueChange={(v) => setNewUsId(v ?? "__none__")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Aucune" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Aucune</SelectItem>
                  {userStories.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              type="submit"
              size="sm"
              disabled={pending || !newTitle.trim()}
            >
              <Plus className="size-4" aria-hidden />
              Ajouter
            </Button>
          </form>
        </CardContent>
      </Card>

      <ScrumSortableView
        items={initialTasks}
        initialMode={mode}
        allowKanban
        renderKanban={(items) => <TaskKanbanBoard tasks={items} />}
        onReorder={async (ids) => {
          const r = await reorderTasks(scrumId, ids);
          return r.ok ? { ok: true } : { ok: false, error: r.error };
        }}
        onViewModePersist={onViewModePersist}
        renderItem={(task) => {
          const color = itemColorById(task.id);

          return (
            <div
              className={cn(
                "flex items-center justify-between gap-2 rounded-md border border-border/60 bg-card/40 py-1.5 pr-1 pl-3",
                color.borderL,
              )}
            >
              <button
                type="button"
                onClick={() => toggleDone(task)}
                disabled={pending}
                className="flex min-w-0 flex-1 items-center gap-2 text-left"
                aria-label={task.done ? "Marquer non faite" : "Marquer faite"}
              >
                <span
                  className={cn(
                    "inline-flex size-4 shrink-0 items-center justify-center rounded border",
                    task.done
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border",
                  )}
                >
                  {task.done && <Check className="size-3" aria-hidden />}
                </span>
                <TaskItem task={task} />
              </button>
              <Button
                size="icon-xs"
                variant="ghost"
                onClick={() => handleDuplicate(task.id)}
                disabled={pending}
                aria-label="Dupliquer"
                title="Dupliquer"
                className="shrink-0 hover:bg-sky-500/10 hover:text-sky-700 dark:hover:text-sky-300"
              >
                <Copy className="size-3" aria-hidden />
              </Button>
              <Button
                size="icon-xs"
                variant="ghost"
                onClick={() => handleRemove(task.id)}
                disabled={pending}
                aria-label="Supprimer"
                className="shrink-0 hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-300"
              >
                <Trash2 className="size-3" aria-hidden />
              </Button>
            </div>
          );
        }}
      />

      <JsonEditor<TaskImport[]>
        label="Coller un JSON pour ajouter/modifier des tâches (id/position optionnels)"
        value={initialTasks}
        schema={taskImportArraySchema as never}
        onApply={handleJsonApply}
        disabled={pending}
      />
    </div>
  );
}