/*
path :           components/scrum/UserStoryBoard.tsx
tag :            ["scrum", "user-story", "us", "board", "crud", "client",
                  "json", "view-mode", "dnd", "kanban", "colors"]
projectId:       <UltimateBaseApp>
type :           component
generic:         false

role:            Board CRUD des user stories d'un projet Scrum. Composant
                 client. Formulaire ajout, édition inline, suppression,
                 JsonEditor permissif, toolbar sticky + DnD vertical
                 (list/grid) + vue kanban (TODO/DOING/DONE) via
                 ScrumSortableView branché sur reorderUserStories +
                 persistance du mode via updateViewMode. Depuis cette
                 version : plus de state local `stories` ni de useEffect
                 de synchronisation (React 19 : setState dans un effect =
                 render en cascade). Le rendu lit directement
                 `initialUserStories` ; après chaque mutation,
                 `router.refresh()` remonte le composant avec les nouvelles
                 props. Conserve intégralement le CRUD et le JsonEditor
                 existants. Reçoit epics et sprints pour les selects de
                 rattachement.
                 NOUVEAU : chaque carte reçoit une couleur cyclique stable
                 (via itemColorById(us.id), hash sur l'id) — bordure
                 gauche épaisse colorée + hover du bouton Éditer coloré.
                 La couleur ne change pas lors d'un réordonnancement DnD
                 (contrairement à un index de position).
                 COULEURS : palette emerald pour le board (carte du
                 formulaire, pastille d'icône, focus ring des champs et
                 des selects, boutons Ajouter / Enregistrer), cohérente
                 avec l'accent « User Stories » du hub projet. Bandeau
                 d'erreur en rose. Aucune modification de logique.
                 "use client" justifié : handlers, DndContext via
                 ScrumSortableView.

flow:            UserStoryBoard({ scrumId, initialUserStories, epics,
                 sprints, mode, onViewModePersist }) → formulaire ajout →
                 addUserStory → router.refresh() (remonte avec nouvelles
                 props) → ScrumSortableView (items=initialUserStories,
                 renderItem=UserStoryItem + bordure colorée,
                 allowKanban, renderKanban=UserStoryKanbanBoard) → DnD →
                 reorderUserStories → router.refresh() → édition inline →
                 updateUserStory → suppression → removeUserStory →
                 JsonEditor → onApply → boucle add/update →
                 router.refresh().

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
                   "@/components/scrum/UserStoryBoard.tsx",
                   "@/components/scrum/UserStoryKanbanBoard.tsx",
                   "@/components/scrum/ViewModeToggle.tsx",
                   "@/components/scrum/items/UserStoryItem.tsx",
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
relatedFiles:    ["@/app/(app)/scrum/actions/us.ts",
                  "@/components/scrum/ScrumSortableView.tsx",
                  "@/components/scrum/items/UserStoryItem.tsx",
                  "@/components/scrum/UserStoryKanbanBoard.tsx",
                  "@/lib/scrum/item-colors.ts",
                  "@/lib/scrum/schema.ts",
                  "@/lib/scrum/types.ts",
                  "@/lib/utils.ts"]
imports:         ["react", "next/navigation", "lucide-react",
                  "@/app/(app)/scrum/actions/us",
                  "@/lib/scrum/types", "@/lib/scrum/schema",
                  "@/lib/scrum/item-colors", "@/lib/utils",
                  "@/app/(app)/scrum/components/JsonEditor",
                  "@/app/(app)/scrum/components/ScrumSortableView",
                  "@/app/(app)/scrum/components/items/UserStoryItem",
                  "@/app/(app)/scrum/components/UserStoryKanbanBoard",
                  "@/components/ui/button", "@/components/ui/input",
                  "@/components/ui/label", "@/components/ui/card",
                  "@/components/ui/select"]
exports:         ["UserStoryBoard", "UserStoryBoardProps"]
useBy:           ["@/app/(app)/scrum/projects/[projectId]/us/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux gérer les US d'un projet",
                  "*en tant qu'utilisateur je veux basculer list/grid/kanban et réordonner par DnD",
                  "*en tant qu'utilisateur je veux ajouter des US en collant un JSON simplifié",
                  "*en tant qu'utilisateur je veux distinguer chaque US par sa bordure colorée",
                  "*en tant qu'utilisateur je veux un board coloré cohérent avec le hub"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Pencil, Check, X } from "lucide-react";
import {
  addUserStory,
  updateUserStory,
  removeUserStory,
  reorderUserStories,
} from "@/app/(app)/scrum/actions/us";
import type { Epic, Sprint, UserStory, ViewMode } from "@/lib/scrum/types";
import {
  userStoryImportArraySchema,
  type UserStoryImport,
} from "@/lib/scrum/schema";
import { itemColorById } from "@/lib/scrum/item-colors";
import { cn } from "@/lib/utils";
import { JsonEditor } from "@/app/(app)/scrum/components/JsonEditor";
import { ScrumSortableView } from "@/app/(app)/scrum/components/ScrumSortableView";
import { UserStoryItem } from "@/app/(app)/scrum/components/items/UserStoryItem";
import { UserStoryKanbanBoard } from "@/app/(app)/scrum/components/UserStoryKanbanBoard";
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

const PRIORITY_OPTIONS = [
  { value: "LOWEST", label: "Très basse" },
  { value: "LOW", label: "Basse" },
  { value: "MEDIUM", label: "Moyenne" },
  { value: "HIGH", label: "Haute" },
  { value: "HIGHEST", label: "Très haute" },
] as const;

const STATUS_OPTIONS = [
  { value: "TODO", label: "À faire" },
  { value: "DOING", label: "En cours" },
  { value: "DONE", label: "Terminé" },
] as const;

export type UserStoryBoardProps = {
  scrumId: string;
  initialUserStories: UserStory[];
  epics: Epic[];
  sprints: Sprint[];
  mode: ViewMode;
  onViewModePersist: (
    next: ViewMode,
  ) => Promise<{ ok: boolean; error?: string }>;
};

export function UserStoryBoard({
  scrumId,
  initialUserStories,
  epics,
  sprints,
  mode,
  onViewModePersist,
}: UserStoryBoardProps) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [newTitle, setNewTitle] = React.useState("");
  const [newAsA, setNewAsA] = React.useState("");
  const [newIWant, setNewIWant] = React.useState("");
  const [newSoThat, setNewSoThat] = React.useState("");
  const [newEpicId, setNewEpicId] = React.useState<string>("__none__");
  const [newSprintId, setNewSprintId] = React.useState<string>("__none__");
  const [newPoints, setNewPoints] = React.useState("");
  const [newPriority, setNewPriority] =
    React.useState<UserStory["priority"]>("MEDIUM");
  const [newStatus, setNewStatus] = React.useState<UserStory["status"]>("TODO");

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editTitle, setEditTitle] = React.useState("");
  const [editAsA, setEditAsA] = React.useState("");
  const [editIWant, setEditIWant] = React.useState("");
  const [editSoThat, setEditSoThat] = React.useState("");
  const [editEpicId, setEditEpicId] = React.useState<string>("__none__");
  const [editSprintId, setEditSprintId] = React.useState<string>("__none__");
  const [editPoints, setEditPoints] = React.useState("");
  const [editPriority, setEditPriority] =
    React.useState<UserStory["priority"]>("MEDIUM");
  const [editStatus, setEditStatus] =
    React.useState<UserStory["status"]>("TODO");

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
    if (
      !newTitle.trim() ||
      !newAsA.trim() ||
      !newIWant.trim() ||
      !newSoThat.trim()
    )
      return;
    await run(() =>
      addUserStory({
        scrumId,
        data: {
          title: newTitle.trim(),
          asA: newAsA.trim(),
          iWant: newIWant.trim(),
          soThat: newSoThat.trim(),
          epicId: newEpicId === "__none__" ? null : newEpicId,
          sprintId: newSprintId === "__none__" ? null : newSprintId,
          storyPoints: newPoints.trim() ? Number(newPoints) : null,
          priority: newPriority,
          status: newStatus,
        },
      }),
    );
    setNewTitle("");
    setNewAsA("");
    setNewIWant("");
    setNewSoThat("");
    setNewEpicId("__none__");
    setNewSprintId("__none__");
    setNewPoints("");
    setNewPriority("MEDIUM");
    setNewStatus("TODO");
  };

  const startEdit = (u: UserStory) => {
    setEditingId(u.id);
    setEditTitle(u.title);
    setEditAsA(u.asA);
    setEditIWant(u.iWant);
    setEditSoThat(u.soThat);
    setEditEpicId(u.epicId ?? "__none__");
    setEditSprintId(u.sprintId ?? "__none__");
    setEditPoints(u.storyPoints?.toString() ?? "");
    setEditPriority(u.priority);
    setEditStatus(u.status);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
    setEditAsA("");
    setEditIWant("");
    setEditSoThat("");
    setEditEpicId("__none__");
    setEditSprintId("__none__");
    setEditPoints("");
    setEditPriority("MEDIUM");
    setEditStatus("TODO");
  };

  const handleUpdate = async (usId: string) => {
    if (
      !editTitle.trim() ||
      !editAsA.trim() ||
      !editIWant.trim() ||
      !editSoThat.trim()
    )
      return;
    await run(() =>
      updateUserStory({
        scrumId,
        usId,
        patch: {
          title: editTitle.trim(),
          asA: editAsA.trim(),
          iWant: editIWant.trim(),
          soThat: editSoThat.trim(),
          epicId: editEpicId === "__none__" ? null : editEpicId,
          sprintId: editSprintId === "__none__" ? null : editSprintId,
          storyPoints: editPoints.trim() ? Number(editPoints) : null,
          priority: editPriority,
          status: editStatus,
        },
      }),
    );
    cancelEdit();
  };

  const handleRemove = async (usId: string) => {
    await run(() =>
      removeUserStory({ scrumId, entity: "userStory", entityId: usId }),
    );
  };

  const handleJsonApply = async (parsed: unknown) => {
    const list = Array.isArray(parsed) ? (parsed as UserStoryImport[]) : [];
    setPending(true);
    setError(null);
    try {
      for (const item of list) {
        const exists = item.id
          ? initialUserStories.some((s) => s.id === item.id)
          : false;
        if (exists && item.id) {
          await updateUserStory({
            scrumId,
            usId: item.id,
            patch: {
              title: item.title,
              asA: item.asA,
              iWant: item.iWant,
              soThat: item.soThat,
              epicId: item.epicId,
              sprintId: item.sprintId,
              acceptanceCriteria: item.acceptanceCriteria,
              storyPoints: item.storyPoints,
              priority: item.priority,
              status: item.status,
            },
          });
        } else {
          await addUserStory({
            scrumId,
            data: {
              title: item.title,
              asA: item.asA,
              iWant: item.iWant,
              soThat: item.soThat,
              epicId: item.epicId,
              sprintId: item.sprintId,
              acceptanceCriteria: item.acceptanceCriteria,
              storyPoints: item.storyPoints,
              priority: item.priority,
              status: item.status,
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
        <div className="rounded-md border border-rose-500/40 bg-rose-500/5 p-2 text-xs text-rose-700 dark:text-rose-400">
          {error}
        </div>
      )}

      <Card className="border-emerald-500/20 bg-emerald-500/[0.02]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <span className="flex size-6 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Plus className="size-3.5" aria-hidden />
            </span>
            Ajouter une user story
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="us-title">Titre</Label>
              <Input
                id="us-title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                disabled={pending}
                className="focus-visible:border-emerald-500/50 focus-visible:ring-emerald-500/30"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="us-asA">En tant que…</Label>
              <Input
                id="us-asA"
                value={newAsA}
                onChange={(e) => setNewAsA(e.target.value)}
                placeholder="utilisateur"
                disabled={pending}
                className="focus-visible:border-emerald-500/50 focus-visible:ring-emerald-500/30"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="us-iWant">Je veux…</Label>
              <Input
                id="us-iWant"
                value={newIWant}
                onChange={(e) => setNewIWant(e.target.value)}
                disabled={pending}
                className="focus-visible:border-emerald-500/50 focus-visible:ring-emerald-500/30"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="us-soThat">Afin de…</Label>
              <Input
                id="us-soThat"
                value={newSoThat}
                onChange={(e) => setNewSoThat(e.target.value)}
                disabled={pending}
                className="focus-visible:border-emerald-500/50 focus-visible:ring-emerald-500/30"
              />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label>Epic</Label>
                <Select
                  value={newEpicId}
                  onValueChange={(v) => setNewEpicId(v ?? "__none__")}
                >
                  <SelectTrigger className="focus:border-emerald-500/50 focus:ring-emerald-500/30">
                    <SelectValue placeholder="Aucun" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">Aucun</SelectItem>
                    {epics.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Sprint</Label>
                <Select
                  value={newSprintId}
                  onValueChange={(v) => setNewSprintId(v ?? "__none__")}
                >
                  <SelectTrigger className="focus:border-emerald-500/50 focus:ring-emerald-500/30">
                    <SelectValue placeholder="Aucun" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">Aucun</SelectItem>
                    {sprints.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="us-points">Points</Label>
                <Input
                  id="us-points"
                  type="number"
                  min={0}
                  value={newPoints}
                  onChange={(e) => setNewPoints(e.target.value)}
                  disabled={pending}
                  className="focus-visible:border-emerald-500/50 focus-visible:ring-emerald-500/30"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Priorité</Label>
                <Select
                  value={newPriority}
                  onValueChange={(v) =>
                    setNewPriority(v as UserStory["priority"])
                  }
                >
                  <SelectTrigger className="focus:border-emerald-500/50 focus:ring-emerald-500/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITY_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Statut</Label>
                <Select
                  value={newStatus}
                  onValueChange={(v) => setNewStatus(v as UserStory["status"])}
                >
                  <SelectTrigger className="focus:border-emerald-500/50 focus:ring-emerald-500/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button
              type="submit"
              size="sm"
              disabled={
                pending ||
                !newTitle.trim() ||
                !newAsA.trim() ||
                !newIWant.trim() ||
                !newSoThat.trim()
              }
              className="w-fit bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600"
            >
              <Plus className="size-4" aria-hidden />
              Ajouter
            </Button>
          </form>
        </CardContent>
      </Card>

      <ScrumSortableView
        items={initialUserStories}
        initialMode={mode}
        allowKanban
        renderKanban={(items) => <UserStoryKanbanBoard userStories={items} />}
        onReorder={async (ids) => {
          const r = await reorderUserStories(scrumId, ids);
          return r.ok ? { ok: true } : { ok: false, error: r.error };
        }}
        onViewModePersist={onViewModePersist}
        renderItem={(us) => {
          const color = itemColorById(us.id);

          return editingId === us.id ? (
            <div className="flex flex-col gap-2">
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                disabled={pending}
                className="focus-visible:border-emerald-500/50 focus-visible:ring-emerald-500/30"
              />
              <Input
                value={editAsA}
                onChange={(e) => setEditAsA(e.target.value)}
                disabled={pending}
                className="focus-visible:border-emerald-500/50 focus-visible:ring-emerald-500/30"
              />
              <Input
                value={editIWant}
                onChange={(e) => setEditIWant(e.target.value)}
                disabled={pending}
                className="focus-visible:border-emerald-500/50 focus-visible:ring-emerald-500/30"
              />
              <Input
                value={editSoThat}
                onChange={(e) => setEditSoThat(e.target.value)}
                disabled={pending}
                className="focus-visible:border-emerald-500/50 focus-visible:ring-emerald-500/30"
              />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Select
                  value={editEpicId}
                  onValueChange={(v) => setEditEpicId(v ?? "__none__")}
                >
                  <SelectTrigger className="focus:border-emerald-500/50 focus:ring-emerald-500/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">Aucun</SelectItem>
                    {epics.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={editSprintId}
                  onValueChange={(v) => setEditSprintId(v ?? "__none__")}
                >
                  <SelectTrigger className="focus:border-emerald-500/50 focus:ring-emerald-500/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">Aucun</SelectItem>
                    {sprints.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <Input
                  type="number"
                  min={0}
                  value={editPoints}
                  onChange={(e) => setEditPoints(e.target.value)}
                  disabled={pending}
                  className="focus-visible:border-emerald-500/50 focus-visible:ring-emerald-500/30"
                />
                <Select
                  value={editPriority}
                  onValueChange={(v) =>
                    setEditPriority(v as UserStory["priority"])
                  }
                >
                  <SelectTrigger className="focus:border-emerald-500/50 focus:ring-emerald-500/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITY_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={editStatus}
                  onValueChange={(v) => setEditStatus(v as UserStory["status"])}
                >
                  <SelectTrigger className="focus:border-emerald-500/50 focus:ring-emerald-500/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                <Button
                  size="xs"
                  onClick={() => handleUpdate(us.id)}
                  disabled={pending}
                  className="bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600"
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
          ) : (
            <div
              className={cn(
                "flex items-start justify-between gap-2 rounded-md border border-border/60 bg-card/40 py-1.5 pr-1 pl-3",
                color.borderL,
              )}
            >
              <div className="min-w-0 flex-1">
                <UserStoryItem userStory={us} />
              </div>
              <div className="flex shrink-0 gap-1">
                <Button
                  size="icon-xs"
                  variant="ghost"
                  onClick={() => startEdit(us)}
                  disabled={pending}
                  aria-label="Éditer"
                  className={cn(color.text, "hover:bg-current/10")}
                >
                  <Pencil className="size-3" aria-hidden />
                </Button>
                <Button
                  size="icon-xs"
                  variant="ghost"
                  onClick={() => handleRemove(us.id)}
                  disabled={pending}
                  aria-label="Supprimer"
                  className="hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-300"
                >
                  <Trash2 className="size-3" aria-hidden />
                </Button>
              </div>
            </div>
          );
        }}
      />

      <JsonEditor<UserStoryImport[]>
        key={JSON.stringify(initialUserStories)}
        label="Coller un JSON pour ajouter/modifier des US (id/position optionnels)"
        value={initialUserStories}
        schema={userStoryImportArraySchema as never}
        onApply={handleJsonApply}
        disabled={pending}
      />
    </div>
  );
}
