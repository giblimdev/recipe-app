/*
path :           components/scrum/FeatureBoard.tsx
tag :            ["scrum", "feature", "board", "crud", "client", "json",
                  "view-mode", "dnd", "colors"]
projectId:       <UltimateBaseApp>
type :           component
generic:         false

role:            Board CRUD des features d'un projet Scrum. Composant
                 client. Formulaire ajout, édition inline, suppression,
                 JsonEditor permissif, toolbar sticky (ViewModeToggle +
                 actions), DnD vertical (list/grid) via ScrumSortableView
                 branché sur reorderFeatures, persistance du mode via
                 updateViewMode. Palette blue (icône du formulaire,
                 bordure du formulaire, barre d'accent gauche sur chaque
                 item). Depuis cette version : plus de state local
                 `features` ni de useEffect de synchronisation (React 19 :
                 setState dans un effect = render en cascade). Le rendu
                 lit directement `initialFeatures` ; après chaque
                 mutation, `router.refresh()` remonte le composant avec
                 les nouvelles props. Conserve intégralement le CRUD et
                 le JsonEditor existants.
                 "use client" justifié : handlers, DndContext via
                 ScrumSortableView.

flow:            FeatureBoard({ scrumId, initialFeatures, mode,
                 onViewModePersist }) → formulaire ajout → addFeature →
                 router.refresh() (remonte avec nouvelles props) →
                 ScrumSortableView (items=initialFeatures,
                 renderItem=FeatureItem) → DnD → reorderFeatures →
                 router.refresh() → édition inline → updateFeature →
                 suppression → removeFeature → JsonEditor → onApply →
                 boucle add/update → router.refresh().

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
                   "@/app/(app)/scrum/components/items/FeatureItem.tsx",
                   "@/lib/scrum/access.ts",
                   "@/lib/scrum/badge-colors.ts",
                   "@/lib/scrum/defaults.ts",
                   "@/lib/scrum/json-io.ts",
                   "@/lib/scrum/mutations.ts",
                   "@/lib/scrum/queries.ts",
                   "@/lib/scrum/schema.ts",
                   "@/lib/scrum/types.ts",
                   "@/lib/scrum/use-reorderable-list.ts",
                   "@/lib/scrum/use-view-mode.ts",
                   "@/lib/scrum/view-mode.ts",
                 ]
relatedFiles:    ["@/app/(app)/scrum/actions/feature.ts",
                  "@/app/(app)/scrum/components/ScrumSortableView.tsx",
                  "@/app/(app)/scrum/components/items/FeatureItem.tsx",
                  "@/lib/scrum/types.ts"]
imports:         ["react", "next/navigation", "lucide-react",
                  "@/app/(app)/scrum/actions/feature",
                  "@/lib/scrum/types", "@/lib/scrum/schema",
                  "@/app/(app)/scrum/components/JsonEditor",
                  "@/app/(app)/scrum/components/ScrumSortableView",
                  "@/app/(app)/scrum/components/items/FeatureItem",
                  "@/app/(app)/components/ui/button", "@/app/(app)/components/ui/input",
                  "@/app/(app)/components/ui/label", "@/app/(app)/components/ui/card",
                  "@/lib/utils"]
exports:         ["FeatureBoard", "FeatureBoardProps"]
useBy:           ["@/app/(app)/scrum/projects/[projectId]/features/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux gérer les features d'un projet",
                  "*en tant qu'utilisateur je veux basculer list/grid et réordonner par DnD",
                  "*en tant qu'utilisateur je veux un board coloré cohérent avec le hub"]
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
  addFeature,
  updateFeature,
  removeFeature,
  reorderFeatures,
} from "@/app/(app)/scrum/actions/feature";
import type { Feature, ViewMode } from "@/lib/scrum/types";
import {
  featureImportArraySchema,
  type FeatureImport,
} from "@/lib/scrum/schema";
import { JsonEditor } from "@/app/(app)/scrum/components/JsonEditor";
import { ScrumSortableView } from "@/app/(app)/scrum/components/ScrumSortableView";
import { FeatureItem } from "@/app/(app)/scrum/components/items/FeatureItem";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type FeatureBoardProps = {
  scrumId: string;
  initialFeatures: Feature[];
  mode: ViewMode;
  onViewModePersist: (
    next: ViewMode,
  ) => Promise<{ ok: boolean; error?: string }>;
};

export function FeatureBoard({
  scrumId,
  initialFeatures,
  mode,
  onViewModePersist,
}: FeatureBoardProps) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [newName, setNewName] = React.useState("");
  const [newDescription, setNewDescription] = React.useState("");

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editName, setEditName] = React.useState("");
  const [editDescription, setEditDescription] = React.useState("");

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
    if (!newName.trim()) return;
    await run(() =>
      addFeature({
        scrumId,
        data: {
          name: newName.trim(),
          description: newDescription.trim() || undefined,
        },
      }),
    );
    setNewName("");
    setNewDescription("");
  };

  const startEdit = (feature: Feature) => {
    setEditingId(feature.id);
    setEditName(feature.name);
    setEditDescription(feature.description ?? "");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditDescription("");
  };

  const handleUpdate = async (featureId: string) => {
    if (!editName.trim()) return;
    await run(() =>
      updateFeature({
        scrumId,
        featureId,
        patch: {
          name: editName.trim(),
          description: editDescription.trim() || undefined,
        },
      }),
    );
    cancelEdit();
  };

  const handleRemove = async (featureId: string) => {
    await run(() =>
      removeFeature({ scrumId, entity: "feature", entityId: featureId }),
    );
  };

  const handleJsonApply = async (parsed: unknown) => {
    const list = Array.isArray(parsed) ? (parsed as FeatureImport[]) : [];
    setPending(true);
    setError(null);
    try {
      for (const item of list) {
        const exists = item.id
          ? initialFeatures.some((f) => f.id === item.id)
          : false;
        if (exists && item.id) {
          await updateFeature({
            scrumId,
            featureId: item.id,
            patch: { name: item.name, description: item.description },
          });
        } else {
          await addFeature({
            scrumId,
            data: { name: item.name, description: item.description },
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

      <Card className="border-blue-500/20 bg-blue-500/[0.02]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <span className="flex size-6 items-center justify-center rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Plus className="size-3.5" aria-hidden />
            </span>
            Ajouter une feature
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="feature-name">Nom</Label>
              <Input
                id="feature-name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nom de la feature"
                disabled={pending}
                className="focus-visible:border-blue-500/50 focus-visible:ring-blue-500/30"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="feature-desc">Description</Label>
              <Input
                id="feature-desc"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Description (optionnel)"
                disabled={pending}
                className="focus-visible:border-blue-500/50 focus-visible:ring-blue-500/30"
              />
            </div>
            <Button
              type="submit"
              size="sm"
              disabled={pending || !newName.trim()}
              className="w-fit bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              <Plus className="size-4" aria-hidden />
              Ajouter
            </Button>
          </form>
        </CardContent>
      </Card>

      <ScrumSortableView
        items={initialFeatures}
        initialMode={mode}
        onReorder={async (ids) => {
          const r = await reorderFeatures(scrumId, ids);
          return r.ok ? { ok: true } : { ok: false, error: r.error };
        }}
        onViewModePersist={onViewModePersist}
        renderItem={(feature) =>
          editingId === feature.id ? (
            <div className="flex flex-col gap-2">
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                disabled={pending}
                className="focus-visible:border-blue-500/50 focus-visible:ring-blue-500/30"
              />
              <Input
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Description"
                disabled={pending}
                className="focus-visible:border-blue-500/50 focus-visible:ring-blue-500/30"
              />
              <div className="flex gap-2">
                <Button
                  size="xs"
                  onClick={() => handleUpdate(feature.id)}
                  disabled={pending}
                  className="bg-blue-600 text-white hover:bg-blue-700"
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
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-1 items-start gap-2">
                <span
                  aria-hidden
                  className="mt-1 h-6 w-1 shrink-0 rounded-full bg-blue-500/60"
                />
                <FeatureItem feature={feature} />
              </div>
              <div className="flex gap-1">
                <Button
                  size="icon-xs"
                  variant="ghost"
                  onClick={() => startEdit(feature)}
                  disabled={pending}
                  aria-label="Éditer"
                  className="hover:bg-blue-500/10 hover:text-blue-700 dark:hover:text-blue-300"
                >
                  <Pencil className="size-3" aria-hidden />
                </Button>
                <Button
                  size="icon-xs"
                  variant="ghost"
                  onClick={() => handleRemove(feature.id)}
                  disabled={pending}
                  aria-label="Supprimer"
                  className="hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-300"
                >
                  <Trash2 className="size-3" aria-hidden />
                </Button>
              </div>
            </div>
          )
        }
      />

      <JsonEditor<FeatureImport[]>
        key={JSON.stringify(initialFeatures)}
        label="Coller un JSON pour ajouter/modifier des features (id/position optionnels)"
        value={initialFeatures}
        schema={featureImportArraySchema as never}
        onApply={handleJsonApply}
        disabled={pending}
      />
    </div>
  );
}
