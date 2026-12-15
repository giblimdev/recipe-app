/*
path :           components/menu-category/MenuCategoryForm.tsx
tag :            ["menu-category", "form", "dialog", "client", "rhf", "zod"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Modale de création/édition d'une catégorie commerciale.
                 - 1 resolver Zod (createMenuCategorySchema).
                 - Contenu dans MenuCategoryFormInner (DANS DialogContent)
                   → reset naturel à la fermeture, ZÉRO useEffect.

userStories :    ["*en tant qu'utilisateur je veux créer/éditer une catégorie de menu"]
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
  createMenuCategorySchema,
  type CreateMenuCategoryFormValues,
} from "@/lib/menu-category/schemas";
import {
  createMenuCategoryAction,
  updateMenuCategoryAction,
} from "@/actions/menu-category/actions";
import type { MenuCategoryRow } from "@/lib/menu-category/types";

export type MenuCategoryFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  workspaceId: string;
  teamId: string;
  menuId: string;
  category?: MenuCategoryRow;
  onSuccess: () => void;
};

export function MenuCategoryForm({
  open,
  onOpenChange,
  mode,
  workspaceId,
  teamId,
  menuId,
  category,
  onSuccess,
}: MenuCategoryFormProps) {
  const isEdit = mode === "edit" && category !== undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <MenuCategoryFormInner
          key={category?.id ?? "new"}
          isEdit={isEdit}
          workspaceId={workspaceId}
          teamId={teamId}
          menuId={menuId}
          category={category}
          onOpenChange={onOpenChange}
          onSuccess={onSuccess}
        />
      </DialogContent>
    </Dialog>
  );
}

function MenuCategoryFormInner({
  isEdit,
  workspaceId,
  teamId,
  menuId,
  category,
  onOpenChange,
  onSuccess,
}: {
  isEdit: boolean;
  workspaceId: string;
  teamId: string;
  menuId: string;
  category?: MenuCategoryRow;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<CreateMenuCategoryFormValues>({
    resolver: zodResolver(createMenuCategorySchema),
    mode: "onChange",
    defaultValues: {
      name: category?.name ?? "",
      description: category?.description ?? "",
      status:
        (category?.status as CreateMenuCategoryFormValues["status"]) ?? "ACTIVE",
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
      isEdit && category
        ? await updateMenuCategoryAction(
            category.id,
            menuId,
            workspaceId,
            teamId,
            payload,
          )
        : await createMenuCategoryAction(menuId, workspaceId, teamId, payload);

    setSubmitting(false);

    if (!result.success) {
      if (result.error.fieldErrors) {
        for (const [field, errors] of Object.entries(result.error.fieldErrors)) {
          form.setError(field as keyof CreateMenuCategoryFormValues, {
            message: errors[0],
          });
        }
      }
      toast.error(result.error.message);
      return;
    }

    toast.success(
      isEdit
        ? `Catégorie « ${values.name} » mise à jour.`
        : `Catégorie « ${values.name} » créée.`,
    );
    onSuccess();
  });

  const errors = form.formState.errors;

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {isEdit
            ? `Modifier « ${category?.name} »`
            : "Nouvelle catégorie de menu"}
        </DialogTitle>
        <DialogDescription>
          {isEdit
            ? "Renommer une catégorie met à jour tous les articles rattachés."
            : "Ajoutez une catégorie commerciale (Entrées, Plats, Desserts…)."}
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-4" noValidate>
        <FormField
          htmlFor="mcat-name"
          label="Nom"
          required
          error={errors.name?.message}
        >
          <Input
            id="mcat-name"
            autoFocus
            autoComplete="off"
            disabled={submitting}
            {...form.register("name")}
            className="h-11"
            aria-invalid={errors.name ? true : undefined}
          />
        </FormField>

        <FormField
          htmlFor="mcat-description"
          label="Description"
          hint="Optionnel."
          error={errors.description?.message}
        >
          <Textarea
            id="mcat-description"
            rows={2}
            disabled={submitting}
            {...form.register("description")}
          />
        </FormField>

        <FormField
          htmlFor="mcat-status"
          label="Statut"
          error={errors.status?.message}
        >
          <select
            id="mcat-status"
            disabled={submitting}
            {...form.register("status")}
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="DRAFT">Brouillon</option>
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