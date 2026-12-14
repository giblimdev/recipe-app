/*
path :           app/(app)/scrum/projects/projects-view.tsx
tag :            ["scrum", "projects", "view", "client", "view-mode",
                  "dnd"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Vue client de la liste des projets Scrum. Reçoit les
                 lignes ScrumListItem[] de listScrumProjects() (déjà
                 sérialisées côté serveur) et orchestre ScrumSortableView
                 (toolbar + DnD vertical + mode list/grid) avec
                 reorderProjects et updateViewMode branchés côté client.
                 Existe parce qu'un Server Component ne peut pas passer de
                 fonctions inline à un Client Component.
                 Trie en interne par position croissante (les projets
                 sans position en fin), puis par createdAt desc.
                 "use client" justifié : ScrumSortableView est client,
                 DndContext, useState/useCallback.

flow:            ProjectsView({ rows }) → tri (position ?? +inf, puis
                 createdAt desc) → ScrumSortableView items initialMode
                 (readProjectViewMode depuis viewMode du 1er item) →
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
                  "@/app/(app)/scrum/components/ScrumSortableView.tsx",
                  "@/app/(app)/scrum/components/items/ProjectItem.tsx",
                  "@/lib/scrum/queries.ts",
                  "@/lib/scrum/view-mode.ts"]
imports:         ["react", "@/lib/scrum/queries",
                  "@/lib/scrum/types", "@/lib/scrum/view-mode",
                  "@/app/(app)/scrum/actions/project",
                  "@/app/(app)/scrum/components/ScrumSortableView",
                  "@/app/(app)/scrum/components/items/ProjectItem"]
exports:         ["ProjectsView", "ProjectsViewProps"]
useBy:           ["@/app/(app)/scrum/projects/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux réordonner mes projets par DnD",
                  "*en tant qu'utilisateur je veux choisir list/grid pour la liste des projets"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import type { ScrumListItem } from "@/lib/scrum/queries";
import type { ViewMode } from "@/lib/scrum/types";
import { readProjectViewMode } from "@/lib/scrum/view-mode";
import {
  reorderProjects,
  updateViewMode,
} from "@/app/(app)/scrum/actions/project";
import { ScrumSortableView } from "@/app/(app)/scrum/components/ScrumSortableView";
import { ProjectItem } from "@/app/(app)/scrum/components/items/ProjectItem";

export type ProjectsViewProps = {
  rows: ScrumListItem[];
};

function sortRows(rows: ScrumListItem[]): ScrumListItem[] {
  return rows.slice().sort((a, b) => {
    const pa = a.position;
    const pb = b.position;
    // Les projets sans position vont en fin, triés par createdAt desc.
    if (pa == null && pb == null) {
      return b.createdAt.localeCompare(a.createdAt);
    }
    if (pa == null) return 1;
    if (pb == null) return -1;
    if (pa !== pb) return pa - pb;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function ProjectsView({ rows }: ProjectsViewProps) {
  const sorted = React.useMemo(() => sortRows(rows), [rows]);

  // Le mode est stocké par projet dans ScrumTree.project.viewMode. On lit
  // celui du premier projet (mode global à la liste des projets) ; fallback
  // "list" si aucun projet n'a de mode explicite.
  const initialMode: ViewMode = React.useMemo(() => {
    const first = sorted[0];
    if (!first) return "list";
    return readProjectViewMode({ viewMode: first.viewMode }, "list");
  }, [sorted]);

  return (
    <ScrumSortableView
      items={sorted}
      initialMode={initialMode}
      onReorder={async (ids) => {
        const r = await reorderProjects({ orderedIds: ids });
        return r.ok ? { ok: true } : { ok: false, error: r.error };
      }}
      onViewModePersist={async (next: ViewMode) => {
        // Persistance du mode "liste des projets" : on l'écrit sur le
        // premier projet (mode global à la liste). Si la liste est vide,
        // rien à persister — le choix sera perdu au prochain montage.
        const first = sorted[0];
        if (!first) return { ok: true };
        const r = await updateViewMode({
          scrumId: first.id,
          viewMode: next,
        });
        return r.ok ? { ok: true } : { ok: false, error: r.error };
      }}
      renderItem={(item) => <ProjectItem item={item} />}
    />
  );
}
