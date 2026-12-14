/*
path :           app/(app)/scrum/components/TaskBoard.tsx
tag :            ["scrum", "task", "board", "crud", "client", "json",
                  "view-mode", "dnd", "kanban", "colors", "duplicate", "edit"]
projectId:       <UltimateBaseApp>
type :           component
generic:         false

role:            Board CRUD des tâches d'un projet Scrum. Composant client.
                 Formulaire ajout, toggle done, édition inline (titre +
                 usId), duplication, suppression, JsonEditor permissif,
                 toolbar sticky + DnD vertical (list/grid) + vue kanban
                 via ScrumSortableView branché sur reorderTasks +
                 persistance du mode via updateViewMode.
                 Chaque carte porte 3 actions à droite :
                 - Pencil  → édition inline (remplace le contenu par un
                             Input titre + Select US + boutons Check/X) ;
                 - Copy    → duplicateTask côté serveur, puis refresh ;
                 - Trash2  → suppression.
                 FIX silent failure : run() attrape les erreurs (catch) et
                 affiche un toast sonner en cas d'échec. Sans ce catch, si
                 duplicateTask throw, l'utilisateur voit le bouton Copy
                 « ne rien faire » (aucun feedback).
                 Toast de succès aussi sur add/update/remove/duplicate.
                 Logs console.info("[TaskBoard.run] ok:", fn.name) pour
                 diagnostic — retirables une fois le bug résolu.

flow:            TaskBoard({ scrumId, initialTasks, userStories, mode,
                 onViewModePersist }) → formulaire ajout → addTask →
                 router.refresh() → ScrumSortableView (items=initialTasks,
                 renderItem=carte colorée avec Edit/Copy/Trash) → DnD →
                 reorderTasks → toggle done → updateTask → édition inline
                 → updateTask → duplication → duplicateTask → suppression
                 → removeTask → JsonEditor → onApply → boucle add/update
                 → router.refresh().

ecosystem:       Scrum = [
                   "@/app/(app)/scrum/actions/task.ts",
                   "@/app/(app)/scrum/components/TaskBoard.tsx",
                   "@/app/(app)/scrum/components/ScrumSortableView.tsx",
                   "@/app/(app)/scrum/components/JsonEditor.tsx",
                   "@/app/(app)/scrum/components/TaskKanbanBoard.tsx",
                   "@/app/(app)/scrum/components/items/TaskItem.tsx",
                   "@/lib/scrum/item-colors.ts",
                 ]
relatedFiles:    ["@/app/(app)/scrum/actions/task.ts",
                  "@/app/(app)/scrum/components/ScrumSortableView.tsx",
                  "@/app/(app)/scrum/components/items/TaskItem.tsx",
                  "@/app/(app)/scrum/components/TaskKanbanBoard.tsx",
                  "@/lib/scrum/item-colors.ts",
                  "@/lib/scrum/schema.ts",
                  "@/lib/scrum/types.ts",
                  "@/lib/utils.ts"]
imports:         ["react", "next/navigation", "lucide-react", "sonner",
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
                  "*en tant qu'utilisateur je veux éditer une tâche (titre + US) sans quitter le board",
                  "*en tant qu'utilisateur je veux dupliquer une tâche en un clic",
                  "*en tant qu'utilisateur je veux que les titres longs ne débordent pas de la carte",
                  "*en tant qu'utilisateur je veux un retour visuel (toast) quand une action échoue"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Check, X, Copy, Pencil } from "lucide-react";
import { toast } from "sonner";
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

const NO_US = "__none__";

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
  const [newUsId, setNewUsId] = React.useState<string>(NO_US);

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editTitle, setEditTitle] = React.useState("");
  const [editUsId, setEditUsId] = React.useState<string>(NO_US);

  // ⚠️ FIX duplicate silencieux : catch + toast + log pour diagnostic.
  const run = async (
    fn: () => Promise<{ ok: boolean; error?: string }>,
    successMessage?: string,
  ) => {
    setPending(true);
    setError(null);
    try {
      const result = await fn();
      // eslint-disable-next-line no-console
      console.info("[TaskBoard.run] result:", result);
      if (!result.ok) {
        const msg = result.error ?? "Une erreur est survenue.";
        setError(msg);
        toast.error(msg);
        return;
      }
      if (successMessage) toast.success(successMessage);
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Une erreur est survenue.";
      // eslint-disable-next-line no-console
      console.error("[TaskBoard.run] THROWN:", err);
      setError(msg);
      toast.error(msg);
    } finally {
      setPending(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await run(
      () =>
        addTask({
          scrumId,
          data: {
            title: newTitle.trim(),
            usId: newUsId === NO_US ? null : newUsId,
          },
        }),
      "Tâche ajoutée",
    );
    setNewTitle("");
    setNewUsId(NO_US);
  };

  const toggleDone = async (task: Task) => {
    await run(
      () =>
        updateTask({
          scrumId,
          taskId: task.id,
          patch: { done: !task.done },
        }),
      task.done ? "Tâche rouverte" : "Tâche terminée",
    );
  };

  const startEdit = (task: Task) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditUsId(task.usId ?? NO_US);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
    setEditUsId(NO_US);
  };

  const handleUpdate = async (taskId: string) => {
    if (!editTitle.trim()) return;
    await run(
      () =>
        updateTask({
          scrumId,
          taskId,
          patch: {
            title: editTitle.trim(),
            usId: editUsId === NO_US ? null : editUsId,
          },
        }),
      "Tâche modifiée",
    );
    cancelEdit();
  };

  const handleRemove = async (taskId: string) => {
    await run(
      () => removeTask({ scrumId, entity: "task", entityId: taskId }),
      "Tâche supprimée",
    );
  };

  const handleDuplicate = async (taskId: string) => {
    // eslint-disable-next-line no-console
    console.info("[TaskBoard.handleDuplicate] click:", { scrumId, taskId });
    await run(
      () => duplicateTask({ scrumId, taskId }),
      "Tâche dupliquée",
    );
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
      toast.success("JSON importé");
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erreur JSON.";
      // eslint-disable-next-line no-console
      console.error("[TaskBoard.handleJsonApply] THROWN:", err);
      setError(msg);
      toast.error(msg);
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
                onValueChange={(v) => setNewUsId(v ?? NO_US)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Aucune" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_US}>Aucune</SelectItem>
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

          if (editingId === task.id) {
            return (
              <div
                className={cn(
                  "flex flex-col gap-2 rounded-md border border-border/60 bg-card/40 p-3",
                  color.borderL,
                )}
              >
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Titre de la tâche"
                  disabled={pending}
                  autoFocus
                />
                <Select
                  value={editUsId}
                  onValueChange={(v) => setEditUsId(v ?? NO_US)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Aucune" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_US}>Aucune</SelectItem>
                    {userStories.map((u) => (
                      <SelectItem key={u.id} value={u.id}>
                        {u.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex gap-2">
                  <Button
                    size="xs"
                    onClick={() => handleUpdate(task.id)}
                    disabled={pending || !editTitle.trim()}
                  >
                    <Check className="size-3" aria-hidden />
                    Enregistrer
                  </Button>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={cancelEdit}
                    disabled={pending}
                  >
                    <X className="size-3" aria-hidden />
                    Annuler
                  </Button>
                </div>
              </div>
            );
          }

          return (
            <div
              className={cn(
                "flex items-center justify-between gap-2 overflow-hidden rounded-md border border-border/60 bg-card/40 py-1.5 pr-1 pl-3",
                color.borderL,
              )}
            >
              <button
                type="button"
                onClick={() => toggleDone(task)}
                disabled={pending}
                className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden text-left"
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
              <div className="flex shrink-0 items-center gap-0.5">
                <Button
                  size="icon-xs"
                  variant="ghost"
                  onClick={() => startEdit(task)}
                  disabled={pending}
                  aria-label="Éditer"
                  title="Éditer"
                  className="hover:bg-amber-500/10 hover:text-amber-700 dark:hover:text-amber-300"
                >
                  <Pencil className="size-3" aria-hidden />
                </Button>
                <Button
                  size="icon-xs"
                  variant="ghost"
                  onClick={() => handleDuplicate(task.id)}
                  disabled={pending}
                  aria-label="Dupliquer"
                  title="Dupliquer"
                  className="hover:bg-sky-500/10 hover:text-sky-700 dark:hover:text-sky-300"
                >
                  <Copy className="size-3" aria-hidden />
                </Button>
                <Button
                  size="icon-xs"
                  variant="ghost"
                  onClick={() => handleRemove(task.id)}
                  disabled={pending}
                  aria-label="Supprimer"
                  title="Supprimer"
                  className="hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-300"
                >
                  <Trash2 className="size-3" aria-hidden />
                </Button>
              </div>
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