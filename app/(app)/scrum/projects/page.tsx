/*
path :           app/(app)/scrum/projects/page.tsx
tag :            ["scrum", "projects", "list", "server", "prisma",
                  "view-mode", "dnd"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page liste des projets Scrum. Server Component qui charge
                 les projets via listScrumProjects() et les affiche avec
                 DnD vertical + mode list/grid persistant.
                 Rendue dynamiquement à la requête : `await connection()`
                 est appelé DANS le sous-composant <ProjectsList>, lui-même
                 enveloppé dans <Suspense>. Sans cette double protection
                 (connection + Suspense boundary), Next 16 (Cache
                 Components) tente de prérendre la page et Prisma déclenche
                 require('node:crypto').randomBytes() → build KO.
                 Depuis cette version : toolbar sticky (ViewModeToggle)
                 + DnD vertical via ScrumSortableView branché sur
                 reorderProjects + persistance du mode via updateViewMode
                 (par projet — le mode est stocké dans ScrumRow.project
                 .viewMode, ou à défaut dans un mode global par workspace
                 stocké dans le premier projet).
                 "use client" NON — page serveur, le client est délégué
                 à ScrumSortableView (déjà "use client").

flow:            ProjectsPage() → header statique → <Suspense fallback>
                 → <ProjectsList> → await connection() → listScrumProjects()
                 → rendu <ProjectsView rows /> où ProjectsView est un
                 Client Component qui orchestre ScrumSortableView +
                 reorderProjects + updateViewMode.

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
relatedFiles:    ["@/lib/scrum/queries.ts",
                  "@/lib/scrum/types.ts",
                  "@/app/(app)/scrum/page.tsx",
                  "@/app/(app)/scrum/actions/project.ts"]
imports:         ["react", "next/link", "next/server",
                  "@/lib/scrum/queries",
                  "@/app/(app)/scrum/projects/projects-view",
                  "@/components/ui/card", "@/components/ui/badge"]
exports:         ["default ProjectsPage"]
useBy:           []
userStories:     ["*en tant qu'utilisateur je veux voir la liste de mes projets Scrum à jour",
                  "*en tant qu'utilisateur je veux réordonner mes projets par DnD",
                  "*en tant qu'utilisateur je veux choisir list/grid pour la liste des projets"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/

import { Suspense } from "react";
import { connection } from "next/server";
import {
  Card,
  CardHeader,
} from "@/components/ui/card";
import { listScrumProjects } from "@/lib/scrum/queries";
import { ProjectsView } from "@/app/(app)/scrum/projects/projects-view";

/**
- Sous-composant dynamique : charge les projets et les affiche.
- Isolé + enveloppé dans <Suspense> pour que Next 16 ne tente pas
- de le prérendre (Prisma → randomBytes → build KO sinon).
 */
async function ProjectsList() {
  // ⚠️ OBLIGATOIRE et EN PREMIER : force le rendu à la requête.
  await connection();

  const projects = await listScrumProjects();

  return <ProjectsView rows={projects} />;
}

/** Fallback léger pendant la requête (fait partie de la coquille statique). */
function ProjectsListSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i} className="border-border/60 bg-card/40">
          <CardHeader>
            <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
            <div className="mt-2 h-3 w-3/4 animate-pulse rounded bg-muted" />
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Projets Scrum
        </h1>
        <p className="text-sm text-muted-foreground">
          Tous les projets Scrum de votre espace.
        </p>
      </header>

      <Suspense fallback={<ProjectsListSkeleton />}>
        <ProjectsList />
      </Suspense>
    </main>
  );
}