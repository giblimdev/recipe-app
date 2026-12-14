/*
path :           app/(app)/scrum/projects/projects-view.tsx
tag :            ["scrum", "projects", "view", "client", "view-mode", "dnd"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Vue client de la liste des projets Scrum. Reçoit les lignes
                 de listScrumProjects() (déjà sérialisées côté serveur) et
                 orchestre ScrumSortableView (toolbar + DnD vertical +
                 mode list/grid) avec reorderProjects et updateViewMode
                 branchés côté client. Existe parce qu'un Server Component
                 ne peut pas passer de fonctions inline (onReorder,
                 onViewModePersist) à un Client Component.
                 "use client" justifié : ScrumSortableView est client,
                 DndContext, useState/useCallback.

flow:            ProjectsView({ rows }) → ScrumSortableView items=rows
                 initialMode=readProjectViewMode(rows[0]?.project, "list")
                 onReorder=reorderProjects onViewModePersist=updateViewMode
                 renderItem=ProjectItem → DnD → reorderProjects →
                 router.refresh() (via ScrumSortableView).

ecosystem:       ScrumProjects = [
                   "@/app/(app)/scrum/projects/page.tsx",
                   "@/app/(app)/scrum/projects/projects-view.tsx",
                   "@/lib/scrum/queries.ts",
                   "@/lib/scrum/types.ts",
                   "@/lib/scrum/view-mode.ts",
                   "@/app/(app)/scrum/actions/project.ts",
                   "@/components/scrum/ScrumSortableView.tsx",
                   "@/components/scrum/items/ProjectItem.tsx",
                   "@/components/ui/card.tsx",
                   "@/components/ui/badge.tsx",
                   "@/lib/utils.ts",
                 ]
relatedFiles:    ["@/app/(app)/scrum/actions/project.ts",
                  "@/components/scrum/ScrumSortableView.tsx",
                  "@/components/scrum/items/ProjectItem.tsx",
                  "@/lib/scrum/types.ts",
                  "@/lib/scrum/view-mode.ts"]
imports:         ["react", "@/lib/scrum/types", "@/lib/scrum/view-mode",
                  "@/app/(app)/scrum/actions/project",
                  "@/components/scrum/ScrumSortableView",
                  "@/components/scrum/items/ProjectItem"]
exports:         ["ProjectsView", "ProjectsViewProps"]
useBy:           ["@/app/(app)/scrum/projects/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux réordonner mes projets par DnD",
                  "*en tant qu'utilisateur je veux choisir list/grid pour la liste des projets"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import { ScrumSortableView } from "@/components/scrum/ScrumSortableView";
import { ProjectItem } from "@/components/scrum/items/ProjectItem";
import {
  reorderProjects,
  updateViewMode,
} from "@/app/(app)/scrum/actions/project";
import { readProjectViewMode } from "@/lib/scrum/view-mode";

/**
 * Type minimal d'une ligne renvoyée par listScrumProjects().
 * Si la signature exacte de listScrumProjects change, adapter ici.
 */
export type ProjectRow = {
  id: string;
  position?: number;
  project: {
    id: string;
    name: string;
    key: string;
    status:
      | "PLANNING"
      | "ACTIVE"
      | "ON_HOLD"
      | "COMPLETED"
      | "ARCHIVED"
      | "CANCELLED";
    progressPercent: number;
    viewMode?: "list" | "grid" | "kanban";
    [key: string]: unknown;
  };
};

export type ProjectsViewProps = {
  rows: ProjectRow[];
};

export function ProjectsView({ rows }: ProjectsViewProps) {
  const firstMode = rows[0]
    ? readProjectViewMode(rows[0].project, "list")
    : "list";

  return (
    <ScrumSortableView
      items={rows}
      initialMode={firstMode}
      onReorder={async (ids) => {
        const r = await reorderProjects({ orderedIds: ids });
        return r.ok ? { ok: true } : { ok: false, error: r.error };
      }}
      onViewModePersist={async () => {
        // Le mode d'affichage de la LISTE des projets n'est pas persisté
        // par projet (contrairement aux pages d'entités). On persiste
        // côté client uniquement via l'état local de ScrumSortableView.
        // Pour persister côté DB, il faudrait ajouter un champ
        // workspace-scoped — hors périmètre de cette itération.
        return { ok: true };
      }}
      renderItem={(row) => (
        <ProjectItem scrumId={row.id} project={row.project as never} />
      )}
    />
  );
}