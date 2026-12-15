/*
path :           components/team/TeamForm.tsx
tag :            ["team", "form", "dialog", "client", "rhf", "zod"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Modale de CRÉATION d'un établissement (mode create only).
                 L'édition se fait en inline dans TeamDetails.

                 - 1 resolver Zod (createTeamSchema).
                 - Champs : nom, slug (auto-généré depuis le nom via bouton
                   "Générer", éditable), description, statut.
                 - Contenu dans TeamFormInner (DANS DialogContent) → reset
                   naturel à la fermeture, ZÉRO useEffect.

flow :           useForm(createTeamSchema) → submit → createTeamAction →
                 succès : toast + onSuccess.

ecosystem :      Team = [
                   "@/actions/team/actions.ts",
                   "@/app/business/workspaces/[workspaceId]/teams/page.tsx",
                   "@/app/business/workspaces/[workspaceId]/teams/[teamId]/page.tsx",
                   "@/components/team/TeamCard.tsx",
                   "@/components/team/TeamDetails.tsx",
                   "@/components/team/TeamDetailView.tsx",
                   "@/components/team/TeamForm.tsx",
                   "@/components/team/TeamGrid.tsx",
                   "@/components/team/TeamList.tsx",
                   "@/components/team/TeamsView.tsx",
                   "@/lib/team/queries.ts",
                   "@/lib/team/schemas.ts",
                   "@/lib/team/service.ts",
                   "@/lib/team/types.ts",
                 ]
relatedFiles :   ["@/lib/team/schemas.ts", "@/actions/team/actions.ts"]
imports :        [
                   "react",
                   "react-hook-form",
                   "@hookform/resolvers/zod",
                   "sonner",
                   "@/components/ui/dialog",
                   "@/components/ui/input",
                   "@/components/ui/textarea",
                   "@/components/ui/button",
                   "@/components/shared/FormField",
                   "@/lib/team/schemas",
                   "@/actions/team/actions",
                 ]
exports :        ["TeamForm", "TeamFormProps"]
useBy :          ["@/components/team/TeamsView.tsx"]

userStories :    ["*en tant qu'utilisateur je veux créer un établissement"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/shared/FormField";
import {
  createTeamSchema,
  slugify,
  type CreateTeamFormValues,
} from "@/lib/team/schemas";
import { createTeamAction } from "@/actions/team/actions";

export type TeamFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: string;
  onSuccess: () => void;
};

export function TeamForm({
  open,
  onOpenChange,
  workspaceId,
  onSuccess,
}: TeamFormProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <TeamFormInner
          workspaceId={workspaceId}
          onOpenChange={onOpenChange}
          onSuccess={onSuccess}
        />
      </DialogContent>
    </Dialog>
  );
}

function TeamFormInner({
  workspaceId,
  onOpenChange,
  onSuccess,
}: {
  workspaceId: string;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<CreateTeamFormValues>({
    resolver: zodResolver(createTeamSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      status: "ACTIVE",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);

    const payload = {
      name: values.name,
      slug: values.slug,
      description: values.description || undefined,
      status: values.status,
    };

    const result = await createTeamAction(workspaceId, payload);

    setSubmitting(false);

    if (!result.success) {
      if (result.error.fieldErrors) {
        for (const [field, errors] of Object.entries(result.error.fieldErrors)) {
          form.setError(field as keyof CreateTeamFormValues, {
            message: errors[0],
          });
        }
      }
      toast.error(result.error.message);
      return;
    }

    toast.success(`Établissement « ${values.name} » créé.`);
    onSuccess();
  });

  const errors = form.formState.errors;

  return (
    <>
      <DialogHeader>
        <DialogTitle>Nouvel établissement</DialogTitle>
        <DialogDescription>
          Créez un nouvel espace (restaurant, point de vente…) pour votre
          workspace.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-4" noValidate>
        <FormField
          htmlFor="team-name"
          label="Nom"
          required
          error={errors.name?.message}
        >
          <Input
            id="team-name"
            autoFocus
            autoComplete="off"
            disabled={submitting}
            {...form.register("name")}
            className="h-11"
            aria-invalid={errors.name ? true : undefined}
          />
        </FormField>

        <FormField
          htmlFor="team-slug"
          label="Slug"
          required
          hint="Auto-généré depuis le nom. Éditable (unique par workspace)."
          error={errors.slug?.message}
        >
          <div className="flex gap-2">
            <Input
              id="team-slug"
              autoComplete="off"
              disabled={submitting}
              {...form.register("slug")}
              className="h-11 flex-1"
              aria-invalid={errors.slug ? true : undefined}
            />
            <Button
              type="button"
              variant="outline"
              className="h-11"
              disabled={submitting}
              onClick={() =>
                form.setValue(
                  "slug",
                  slugify(form.getValues("name")),
                  { shouldValidate: true },
                )
              }
            >
              Générer
            </Button>
          </div>
        </FormField>

        <FormField
          htmlFor="team-description"
          label="Description"
          hint="Optionnel."
          error={errors.description?.message}
        >
          <Textarea
            id="team-description"
            rows={3}
            disabled={submitting}
            {...form.register("description")}
          />
        </FormField>

        <FormField
          htmlFor="team-status"
          label="Statut"
          error={errors.status?.message}
        >
          <select
            id="team-status"
            disabled={submitting}
            {...form.register("status")}
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="ACTIVE">Actif</option>
            <option value="ARCHIVED">Archivé</option>
          </select>
        </FormField>

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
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
            {submitting ? "Enregistrement…" : "Créer"}
          </Button>
        </div>
      </form>
    </>
  );
}