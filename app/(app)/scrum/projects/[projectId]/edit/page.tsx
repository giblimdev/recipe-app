/*
path :           app/(app)/scrum/projects/[projectId]/edit/page.tsx
tag :            ["scrum", "projects", "edit", "page", "server", "crud"]
projectId:       <UltimateBaseApp>
type :           page
generic:         false

role:            Page d'édition d'un projet Scrum. Server Component
                 wrapper avec <Suspense> (requis par Next.js 16 +
                 cacheComponents pour les routes dynamiques). Le composant
                 enfant EditProjectContent charge l'arbre via
                 loadScrumTree, puis rend ProjectForm (Client Component)
                 en lui passant directement une Server Action inline
                 (handleUpdate, marquée "use server") qui appelle
                 updateProject puis redirect. Corrige l'erreur « Event
                 handlers cannot be passed to Client Component props » :
                 aucun wrapper de fonction n'est défini côté serveur —
                 seule une Server Action traverse la frontière. Aucun
                 fichier annexe (edit-project-form.tsx) n'est nécessaire.
                 Si l'arbre est absent, notFound().

flow:            EditProjectPage({ params }) → <Suspense fallback> →
                 EditProjectContent(params) → await params →
                 loadScrumTree → notFound si null → header +
                 <ProjectForm initial={project} onSubmit={handleUpdate}
                 submitLabel="Enregistrer" /> → handleUpdate (Server
                 Action inline) → updateProject({ scrumId, patch: data })
                 → redirect(`/scrum/projects/${projectId}`).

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
                   "@/app/(app)/scrum/components/SprintBoard.tsx",
                   "@/app/(app)/scrum/components/TaskBoard.tsx",
                   "@/app/(app)/scrum/components/UserStoryBoard.tsx",
                   "@/lib/scrum/access.ts",
                   "@/lib/scrum/defaults.ts",
                   "@/lib/scrum/json-io.ts",
                   "@/lib/scrum/mutations.ts",
                   "@/lib/scrum/queries.ts",
                   "@/lib/scrum/schema.ts",
                   "@/lib/scrum/types.ts",
                 ]
relatedFiles:    ["@/lib/scrum/queries.ts",
                  "@/app/(app)/scrum/components/ProjectForm.tsx",
                  "@/app/(app)/scrum/actions/project.ts",
                  "@/lib/scrum/schema.ts",
                  "@/app/(app)/scrum/projects/[projectId]/page.tsx"]
imports:         ["react", "next/navigation", "next/link", "lucide-react",
                  "@/lib/scrum/queries",
                  "@/app/(app)/scrum/actions/project",
                  "@/app/(app)/scrum/components/ProjectForm",
                  "@/lib/scrum/schema",
                  "@/components/ui/button"]
exports:         ["default"]
useBy:           ["@/app/(app)/scrum/projects/[projectId]/project-detail-content.tsx"]

userStories:     ["*en tant qu'utilisateur je veux éditer les infos d'un projet"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { loadScrumTree } from "@/lib/scrum/queries";
import { updateProject } from "@/app/(app)/scrum/actions/project";
import { ProjectForm } from "@/app/(app)/scrum/components/ProjectForm";
import type { CreateProjectInput } from "@/lib/scrum/schema";
import { Button } from "@/components/ui/button";

async function EditProjectContent({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const tree = await loadScrumTree(projectId);
  if (!tree) notFound();

  const project = tree.project;

  // Server Action inline : autorisée à traverser la frontière serveur/client.
  // Appelée depuis ProjectForm (Client Component) au submit du formulaire.
  // Fait l'update puis redirige vers la page hub du projet.
  async function handleUpdate(data: CreateProjectInput) {
    "use server";
    await updateProject({ scrumId: projectId, patch: data });
    redirect(`/scrum/projects/${projectId}`);
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-2">
        <Button
          nativeButton={false}
          variant="ghost"
          size="sm"
          className="w-fit"
          render={<Link href={`/scrum/projects/${projectId}`} />}
        >
          <ArrowLeft className="size-4" aria-hidden />
          Projet
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Éditer · {project.name}
        </h1>
        <p className="text-sm text-muted-foreground">
          Modifier les informations du projet.
        </p>
      </header>

      <ProjectForm
        initial={project}
        onSubmit={handleUpdate}
        submitLabel="Enregistrer"
      />
    </div>
  );
}

export default function EditProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-2 px-4 py-12 sm:px-6">
          <p className="text-sm text-muted-foreground">Chargement…</p>
        </div>
      }
    >
      <EditProjectContent params={params} />
    </Suspense>
  );
}
