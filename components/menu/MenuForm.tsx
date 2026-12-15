/*
path :           components/menu/MenuForm.tsx
tag :            ["menu", "form", "dialog", "client", "rhf", "zod"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Modale de création/édition d'un menu.
                 - 1 resolver Zod (createMenuSchema) utilisé en create ET edit.
                 - Contenu dans MenuFormInner (DANS DialogContent) → reset
                   naturel à la fermeture, ZÉRO useEffect.

userStories :    ["*en tant qu'utilisateur je veux créer/éditer un menu"]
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
  createMenuSchema,
  type CreateMenuFormValues,
} from "@/lib/menu/schemas";
import {
  createMenuAction,
  updateMenuAction,
} from "@/actions/menu/actions";
import type { MenuRow } from "@/lib/menu/types";

export type MenuFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  workspaceId: string;
  teamId: string;
  menu?: MenuRow;
  onSuccess: () => void;
};

export function MenuForm({
  open,
  onOpenChange,
  mode,
  workspaceId,
  teamId,
  menu,
  onSuccess,
}: MenuFormProps) {
  const isEdit = mode === "edit" && menu !== undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <MenuFormInner
          key={menu?.id ?? "new"}
          isEdit={isEdit}
          workspaceId={workspaceId}
          teamId={teamId}
          menu={menu}
          onOpenChange={onOpenChange}
          onSuccess={onSuccess}
        />
      </DialogContent>
    </Dialog>
  );
}

function MenuFormInner({
  isEdit,
  workspaceId,
  teamId,
  menu,
  onOpenChange,
  onSuccess,
}: {
  isEdit: boolean;
  workspaceId: string;
  teamId: string;
  menu?: MenuRow;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<CreateMenuFormValues>({
    resolver: zodResolver(createMenuSchema),
    mode: "onChange",
    defaultValues: {
      name: menu?.name ?? "",
      description: menu?.description ?? "",
      status:
        (menu?.status as CreateMenuFormValues["status"]) ?? "ACTIVE",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);

    const payload = {
      name: values.name,
      description: values.description || undefined,
      status: values.status,
    };

    const result =
      isEdit && menu
        ? await updateMenuAction(menu.id, workspaceId, teamId, payload)
        : await createMenuAction(workspaceId, teamId, payload);

    setSubmitting(false);

    if (!result.success) {
      if (result.error.fieldErrors) {
        for (const [field, errors] of Object.entries(result.error.fieldErrors)) {
          form.setError(field as keyof CreateMenuFormValues, {
            message: errors[0],
          });
        }
      }
      toast.error(result.error.message);
      return;
    }

    toast.success(
      isEdit
        ? `Menu « ${values.name} » mis à jour.`
        : `Menu « ${values.name} » créé.`,
    );
    onSuccess();
  });

  const errors = form.formState.errors;

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {isEdit ? `Modifier « ${menu?.name} »` : "Nouveau menu"}
        </DialogTitle>
        <DialogDescription>
          {isEdit
            ? "Modifiez les informations du menu."
            : "Créez un nouveau menu pour cet établissement."}
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-4" noValidate>
        <FormField
          htmlFor="menu-name"
          label="Nom"
          required
          error={errors.name?.message}
        >
          <Input
            id="menu-name"
            autoFocus
            autoComplete="off"
            disabled={submitting}
            {...form.register("name")}
            className="h-11"
            aria-invalid={errors.name ? true : undefined}
          />
        </FormField>

        <FormField
          htmlFor="menu-description"
          label="Description"
          hint="Optionnel."
          error={errors.description?.message}
        >
          <Textarea
            id="menu-description"
            rows={3}
            disabled={submitting}
            {...form.register("description")}
          />
        </FormField>

        <FormField
          htmlFor="menu-status"
          label="Statut"
          error={errors.status?.message}
        >
          <select
            id="menu-status"
            disabled={submitting}
            {...form.register("status")}
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="DRAFT">Brouillon</option>
            <option value="ACTIVE">Publié</option>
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
            {submitting
              ? "Enregistrement…"
              : isEdit
                ? "Enregistrer"
                : "Créer"}
          </Button>
        </div>
      </form>
    </>
  );
}