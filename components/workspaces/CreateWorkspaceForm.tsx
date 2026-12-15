/*
path :           components/workspaces/CreateWorkspaceForm.tsx
tag :            ["workspace", "form", "client", "rhf", "zod", "create"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Formulaire de création de workspace (Client Component).
                 Utilise RHF + zodResolver(createWorkspaceSchema). Champs nom
                 (obligatoire) et description (optionnelle). En succès :
                 toast sonner + router.push vers la fiche du workspace créé.
                 En erreur : mappe les fieldErrors Zod vers RHF + toast.

flow :           useForm<CreateWorkspaceFormValues> → onSubmit → Server
                 Action createWorkspaceAction → succès : push ; erreur :
                 setError + toast.

ecosystem :      Workspace = [
                   "@/actions/workspace/actions.ts",
                   "@/app/business/workspace/[workspaceId]/page.tsx",
                   "@/app/business/workspace/new/page.tsx",
                   "@/app/business/workspace/page.tsx",
                   "@/components/workspace/CreateWorkspaceForm.tsx",
                   "@/components/workspace/WorkspaceCard.tsx",
                   "@/components/workspace/WorkspaceDetailView.tsx",
                   "@/components/workspace/WorkspacesView.tsx",
                   "@/lib/workspace/queries.ts",
                   "@/lib/workspace/schemas.ts",
                   "@/lib/workspace/service.ts",
                   "@/lib/workspace/types.ts",
                 ]
relatedFiles :   ["@/lib/workspace/schemas.ts", "@/actions/workspace/actions.ts"]
imports :        ["react", "next/navigation", "react-hook-form", "@hookform/resolvers/zod", "sonner", "@/lib/workspace/schemas", "@/actions/workspace/actions", "@/components/shared/FormField", "@/components/ui/input", "@/components/ui/textarea", "@/components/ui/button"]
exports :        ["CreateWorkspaceForm"]
useBy :          ["@/app/business/workspace/new/page.tsx"]

userStories :    ["*en tant qu'utilisateur je veux créer un workspace via un formulaire clair",
                  "*en tant qu'utilisateur je veux voir les erreurs de validation sous chaque champ"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";
// "use client" requis : state RHF + navigation post-succès + toast.

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  createWorkspaceSchema,
  type CreateWorkspaceFormValues,
} from "@/lib/workspaces/schemas";
import { createWorkspaceAction } from "@/actions/workspaces/actions";
import { FormField } from "@/components/shared/FormField";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export function CreateWorkspaceForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<CreateWorkspaceFormValues>({
    resolver: zodResolver(createWorkspaceSchema),
    mode: "onChange",
    defaultValues: { name: "", description: "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);
    const result = await createWorkspaceAction(values);
    setSubmitting(false);

    if (!result.success) {
      if (result.error.fieldErrors) {
        for (const [field, errors] of Object.entries(result.error.fieldErrors)) {
          form.setError(field as keyof CreateWorkspaceFormValues, {
            message: errors[0],
          });
        }
      }
      toast.error(result.error.message);
      return;
    }

    toast.success(`Workspace « ${result.data.name} » créé.`);
    router.push(`/business/workspaces/${result.data.id}`);
  });

  const errors = form.formState.errors;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <FormField
        htmlFor="name"
        label="Nom du workspace"
        required
        hint="Ex. « Restaurant Cali », « Mon activité traiteur »…"
        error={errors.name?.message}
      >
        <Input
          id="name"
          autoFocus
          autoComplete="off"
          {...form.register("name")}
          className="h-11"
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "name-error" : undefined}
        />
      </FormField>

      <FormField
        htmlFor="description"
        label="Description"
        hint="Optionnel. Quelques mots sur cet espace de travail."
        error={errors.description?.message}
      >
        <Textarea
          id="description"
          rows={4}
          {...form.register("description")}
          className="min-h-[100px]"
          aria-invalid={errors.description ? true : undefined}
          aria-describedby={errors.description ? "description-error" : undefined}
        />
      </FormField>

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={submitting}
          className="h-11 w-full sm:w-auto"
        >
          Annuler
        </Button>
        <Button
          type="submit"
          disabled={submitting || !form.formState.isValid}
          aria-busy={submitting}
          className="h-11 w-full sm:w-auto"
        >
          {submitting ? "Création…" : "Créer le workspace"}
        </Button>
      </div>
    </form>
  );
}