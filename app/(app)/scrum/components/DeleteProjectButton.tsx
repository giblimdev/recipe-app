/*
path :           components/scrum/DeleteProjectButton.tsx
tag :            ["scrum", "project", "delete", "client", "button", "ux",
                  "colors"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton de suppression (soft delete) d'un projet Scrum.
                 Demande une confirmation native, appelle la Server Action
                 deleteProject, affiche un toast (succès / erreur), puis
                 redirige vers /scrum/projects. Depuis cette version :
                 fond rose (bg-rose-500/10) et bordure rose pour
                 signaler l'intention destructive. État pending
                 désactivant le bouton. "use client" justifié : confirm,
                 toast, router et appel de Server Action.
 
flow:            DeleteProjectButton({ scrumId, projectName }) → clic →
                 window.confirm → deleteProject(scrumId) → si !ok :
                 toast.error → sinon toast.success + router.push(
                 "/scrum/projects") + router.refresh().

ecosystem:       Scrum = [
                   "@/app/(app)/scrum/actions/project.ts",
                   "@/components/scrum/DeleteProjectButton.tsx",
                 ]
relatedFiles:    ["@/app/(app)/scrum/actions/project.ts",
                  "@/app/(app)/scrum/projects/[projectId]/project-detail-content.tsx"]
imports:         ["react", "next/navigation", "sonner", "lucide-react",
                  "@/app/(app)/scrum/actions/project",
                  "@/components/ui/button"]
exports:         ["DeleteProjectButton", "DeleteProjectButtonProps"]
useBy:           ["@/app/(app)/scrum/projects/[projectId]/project-detail-content.tsx"]

userStories:     ["*en tant qu'utilisateur je veux supprimer un projet Scrum"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { deleteProject } from "@/app/(app)/scrum/actions/project";
import { Button } from "@/components/ui/button";

export type DeleteProjectButtonProps = {
  scrumId: string;
  projectName: string;
};

export function DeleteProjectButton({
  scrumId,
  projectName,
}: DeleteProjectButtonProps) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Supprimer le projet « ${projectName} » ? Il n'apparaîtra plus dans la liste.`,
    );
    if (!confirmed) return;

    setPending(true);
    try {
      const result = await deleteProject(scrumId);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Projet supprimé.");
      router.push("/scrum/projects");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleDelete}
      disabled={pending}
      className="border-rose-500/30 bg-rose-500/10 text-rose-700 hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-800 dark:text-rose-300 dark:hover:text-rose-200"
    >
      <Trash2 className="size-4" aria-hidden />
      {pending ? "Suppression…" : "Supprimer"}
    </Button>
  );
}
