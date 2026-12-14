/*
path :           components/scrum/EpicBoard.tsx
tag :            ["scrum", "epic", "board", "crud", "client", "json",
                  "view-mode", "dnd", "colors", "per-card"]
projectId:       <UltimateBaseApp>
type :           component
generic:         false

role:            Board CRUD des epics d'un projet Scrum. Composant client.
                 Formulaire ajout, édition inline, suppression, JsonEditor
                 permissif, toolbar sticky + DnD vertical (list/grid) via
                 ScrumSortableView branché sur reorderEpics + persistance
                 du mode via updateViewMode. Depuis cette version :
                 - palette amber pour le board (formulaire, bouton Ajouter) ;
                 - COULEUR DIFFÉRENTE PAR CARTE (cyclique sur 8 couleurs) :
                   bordure gauche épaisse colorée (borderL), hover du
                   bouton Éditer ;
                 - plus de state local `epics` ni de useEffect de synchro
                   (React 19) ; le rendu lit directement `initialEpics`.
                 Conserve intégralement le CRUD et le JsonEditor existants.
                 "use client" justifié : handlers, DndContext via
                 ScrumSortableView.

flow:            EpicBoard({ scrumId, initialEpics, mode,
                 onViewModePersist }) → formulaire ajout → addEpic →
                 router.refresh() → ScrumSortableView (items=initialEpics,
                 renderItem avec itemColorClasses(index).borderL) → DnD →
                 reorderEpics → router.refresh() → édition inline →
                 updateEpic → suppression → removeEpic → JsonEditor →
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
                   "@/app/(app)/scrum/components/EpicBoard.tsx",
                   "@/app/(app)/scrum/components/FeatureBoard.tsx",
                   "@/app/(app)/scrum/components/JsonEditor.tsx",
                   "@/app/(app)/scrum/components/PersonaBoard.tsx",
                   "@/app/(app)/scrum/components/ProjectForm.tsx",
                   "@/app/(app)/scrum/components/ProjectSummaryCard.tsx",
                   "@/app/(app)/scrum/components/ScrumSortableView.tsx",
                   "@/app/(app)/scrum/components/SortableItem.tsx",
                   "@/app/(app)/scrum/components/SprintBoard.tsx",
                   "@/app/(app)/scrum/components/TaskBoard.tsx",
                   "@/app/(app)/scrum/components/UserStoryBoard.tsx",
                   "@/app/(app)/scrum/components/ViewModeToggle.tsx",
                   "@/app/(app)/scrum/components/items/EpicItem.tsx",
                   "@/lib/scrum/access.ts",
                   "@/lib/scrum/badge-colors.ts",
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
relatedFiles:    ["@/app/(app)/scrum/actions/epic.ts",
                  "@/app/(app)/scrum/components/ScrumSortableView.tsx",
                  "@/app/(app)/scrum/components/items/EpicItem.tsx",
                  "@/lib/scrum/item-colors.ts",
                  "@/lib/scrum/schema.ts",
                  "@/lib/scrum/types.ts"]
imports:         ["react", "next/navigation", "lucide-react",
                  "@/app/(app)/scrum/actions/epic",
                  "@/lib/scrum/types", "@/lib/scrum/schema",
                  "@/lib/scrum/item-colors",
                  "@/app/(app)/scrum/components/JsonEditor",
                  "@/app/(app)/scrum/components/ScrumSortableView",
                  "@/app/(app)/scrum/components/items/EpicItem",
                  "@/components/ui/button", "@/components/ui/input",
                  "@/components/ui/label", "@/components/ui/card",
                  "@/components/ui/select", "@/components/ui/textarea",
                  "@/lib/utils"]
exports:         ["EpicBoard", "EpicBoardProps"]
useBy:           ["@/app/(app)/scrum/projects/[projectId]/epics/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux gérer les epics d'un projet",
                  "*en tant qu'utilisateur je veux basculer list/grid et réordonner par DnD",
                  "*en tant qu'utilisateur je veux distinguer chaque epic par sa bordure colorée"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Pencil, Check, X } from "lucide-react";
import {
  addEpic,
  updateEpic,
  removeEpic,
  reorderEpics,
} from "@/app/(app)/scrum/actions/epic";
import type { Epic, ViewMode } from "@/lib/scrum/types";
import { epicImportArraySchema, type EpicImport } from "@/lib/scrum/schema";
import { itemColorClasses } from "@/lib/scrum/item-colors";
import { JsonEditor } from "@/app/(app)/scrum/components/JsonEditor";
import { ScrumSortableView } from "@/app/(app)/scrum/components/ScrumSortableView";
import { EpicItem } from "@/app/(app)/scrum/components/items/EpicItem";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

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

export type EpicBoardProps = {
  scrumId: string;
  initialEpics: Epic[];
  mode: ViewMode;
  onViewModePersist: (
    next: ViewMode,
  ) => Promise<{ ok: boolean; error?: string }>;
};

export function EpicBoard({
  scrumId,
  initialEpics,
  mode,
  onViewModePersist,
}: EpicBoardProps) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [newTitle, setNewTitle] = React.useState("");
  const [newDescription, setNewDescription] = React.useState("");
  const [newPriority, setNewPriority] =
    React.useState<Epic["priority"]>("MEDIUM");
  const [newStatus, setNewStatus] = React.useState<Epic["status"]>("TODO");

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editTitle, setEditTitle] = React.useState("");
  const [editDescription, setEditDescription] = React.useState("");
  const [editPriority, setEditPriority] =
    React.useState<Epic["priority"]>("MEDIUM");
  const [editStatus, setEditStatus] = React.useState<Epic["status"]>("TODO");

  // Index stable par id (ordre de position) → couleur cyclique déterministe.
  const indexById = React.useMemo(() => {
    const sorted = initialEpics.slice().sort((a, b) => a.position - b.position);
    const map = new Map<string, number>();
    sorted.forEach((e, i) => map.set(e.id, i));
    return map;
  }, [initialEpics]);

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
      addEpic({
        scrumId,
        data: {
          title: newTitle.trim(),
          description: newDescription.trim() || undefined,
          priority: newPriority,
          status: newStatus,
        },
      }),
    );
    setNewTitle("");
    setNewDescription("");
    setNewPriority("MEDIUM");
    setNewStatus("TODO");
  };

  const startEdit = (e: Epic) => {
    setEditingId(e.id);
    setEditTitle(e.title);
    setEditDescription(e.description ?? "");
    setEditPriority(e.priority);
    setEditStatus(e.status);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
    setEditDescription("");
    setEditPriority("MEDIUM");
    setEditStatus("TODO");
  };

  const handleUpdate = async (epicId: string) => {
    if (!editTitle.trim()) return;
    await run(() =>
      updateEpic({
        scrumId,
        epicId,
        patch: {
          title: editTitle.trim(),
          description: editDescription.trim() || undefined,
          priority: editPriority,
          status: editStatus,
        },
      }),
    );
    cancelEdit();
  };

  const handleRemove = async (epicId: string) => {
    await run(() => removeEpic({ scrumId, entity: "epic", entityId: epicId }));
  };

  const handleJsonApply = async (parsed: unknown) => {
    const list = Array.isArray(parsed) ? (parsed as EpicImport[]) : [];
    setPending(true);
    setError(null);
    try {
      for (const item of list) {
        const exists = item.id
          ? initialEpics.some((e) => e.id === item.id)
          : false;
        if (exists && item.id) {
          await updateEpic({
            scrumId,
            epicId: item.id,
            patch: {
              title: item.title,
              description: item.description,
              priority: item.priority,
              status: item.status,
            },
          });
        } else {
          await addEpic({
            scrumId,
            data: {
              title: item.title,
              description: item.description,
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

      <Card className="border-amber-500/20 bg-amber-500/[0.02]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <span className="flex size-6 items-center justify-center rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Plus className="size-3.5" aria-hidden />
            </span>
            Ajouter un epic
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="epic-title">Titre</Label>
              <Input
                id="epic-title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Titre de l'epic"
                disabled={pending}
                className="focus-visible:border-amber-500/50 focus-visible:ring-amber-500/30"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="epic-desc">Description</Label>
              <Textarea
                id="epic-desc"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                rows={2}
                disabled={pending}
                className="focus-visible:border-amber-500/50 focus-visible:ring-amber-500/30"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1.5">
                <Label>Priorité</Label>
                <Select
                  value={newPriority}
                  onValueChange={(v) => setNewPriority(v as Epic["priority"])}
                >
                  <SelectTrigger className="focus:border-amber-500/50 focus:ring-amber-500/30">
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
                  onValueChange={(v) => setNewStatus(v as Epic["status"])}
                >
                  <SelectTrigger className="focus:border-amber-500/50 focus:ring-amber-500/30">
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
              disabled={pending || !newTitle.trim()}
              className="w-fit bg-amber-600 text-white hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600"
            >
              <Plus className="size-4" aria-hidden />
              Ajouter
            </Button>
          </form>
        </CardContent>
      </Card>

      <ScrumSortableView
        items={initialEpics}
        initialMode={mode}
        onReorder={async (ids) => {
          const r = await reorderEpics(scrumId, ids);
          return r.ok ? { ok: true } : { ok: false, error: r.error };
        }}
        onViewModePersist={onViewModePersist}
        renderItem={(epic) => {
          const idx = indexById.get(epic.id) ?? 0;
          const color = itemColorClasses(idx);

          return editingId === epic.id ? (
            <div className="flex flex-col gap-2">
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                disabled={pending}
                className="focus-visible:border-amber-500/50 focus-visible:ring-amber-500/30"
              />
              <Textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                rows={2}
                disabled={pending}
                className="focus-visible:border-amber-500/50 focus-visible:ring-amber-500/30"
              />
              <div className="grid grid-cols-2 gap-2">
                <Select
                  value={editPriority}
                  onValueChange={(v) => setEditPriority(v as Epic["priority"])}
                >
                  <SelectTrigger className="focus:border-amber-500/50 focus:ring-amber-500/30">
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
                  onValueChange={(v) => setEditStatus(v as Epic["status"])}
                >
                  <SelectTrigger className="focus:border-amber-500/50 focus:ring-amber-500/30">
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
                  onClick={() => handleUpdate(epic.id)}
                  disabled={pending}
                  className="bg-amber-600 text-white hover:bg-amber-700"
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
                "flex items-start justify-between gap-2 rounded-md border border-border/60 bg-card/40 py-1.5 pl-3 pr-1",
                color.borderL,
              )}
            >
              <div className="min-w-0 flex-1">
                <EpicItem epic={epic} />
              </div>
              <div className="flex gap-1">
                <Button
                  size="icon-xs"
                  variant="ghost"
                  onClick={() => startEdit(epic)}
                  disabled={pending}
                  aria-label="Éditer"
                  className={cn(color.text, "hover:bg-current/10")}
                >
                  <Pencil className="size-3" aria-hidden />
                </Button>
                <Button
                  size="icon-xs"
                  variant="ghost"
                  onClick={() => handleRemove(epic.id)}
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

      <JsonEditor<EpicImport[]>
        key={JSON.stringify(initialEpics)}
        label="Coller un JSON pour ajouter/modifier des epics (id/position optionnels)"
        value={initialEpics}
        schema={epicImportArraySchema as never}
        onApply={handleJsonApply}
        disabled={pending}
      />
    </div>
  );
}
