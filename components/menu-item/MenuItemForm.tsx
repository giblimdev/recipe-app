/*
path :           components/menu-item/MenuItemForm.tsx
tag :            ["menu-item", "form", "dialog", "client", "rhf", "zod"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Modale de création/édition d'un article.
                 Champs : nom, description, URL image, recette liée (select),
                 5 booléens (isVegetarian/isVegan/isSpicy/isGlutenFree/
                 isAvailable).
                 ⚠️ Pas de champ `price` / `status` / `alt` (absents du
                 schéma Prisma — cf. note en tête de phase).
                 ⚠️ La catégorie (Section string) est IMMUABLE — passée en
                 contexte à la création, affichée en lecture seule en édition.

userStories :    ["*en tant qu'utilisateur je veux créer/éditer un article"]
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
  createMenuItemSchema,
  type CreateMenuItemFormValues,
} from "@/lib/menu-item/schemas";
import {
  createMenuItemAction,
  updateMenuItemAction,
} from "@/actions/menu-item/actions";
import type { MenuItemRow, RecipeRef } from "@/lib/menu-item/types";

export type MenuItemFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  workspaceId: string;
  teamId: string;
  menuId: string;
  sectionName: string;
  item?: MenuItemRow;
  recipes: RecipeRef[];
  onSuccess: () => void;
};

export function MenuItemForm({
  open,
  onOpenChange,
  mode,
  workspaceId,
  teamId,
  menuId,
  sectionName,
  item,
  recipes,
  onSuccess,
}: MenuItemFormProps) {
  const isEdit = mode === "edit" && item !== undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <MenuItemFormInner
          key={item?.id ?? "new"}
          isEdit={isEdit}
          workspaceId={workspaceId}
          teamId={teamId}
          menuId={menuId}
          sectionName={sectionName}
          item={item}
          recipes={recipes}
          onOpenChange={onOpenChange}
          onSuccess={onSuccess}
        />
      </DialogContent>
    </Dialog>
  );
}

function MenuItemFormInner({
  isEdit,
  workspaceId,
  teamId,
  menuId,
  sectionName,
  item,
  recipes,
  onOpenChange,
  onSuccess,
}: {
  isEdit: boolean;
  workspaceId: string;
  teamId: string;
  menuId: string;
  sectionName: string;
  item?: MenuItemRow;
  recipes: RecipeRef[];
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<CreateMenuItemFormValues>({
    resolver: zodResolver(createMenuItemSchema),
    mode: "onChange",
    defaultValues: {
      name: item?.name ?? "",
      description: item?.description ?? "",
      imageUrl: item?.imageUrl ?? "",
      recipeId: item?.recipeId ?? null,
      isVegetarian: item?.isVegetarian ?? false,
      isVegan: item?.isVegan ?? false,
      isSpicy: item?.isSpicy ?? false,
      isGlutenFree: item?.isGlutenFree ?? false,
      isAvailable: item?.isAvailable ?? true,
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);

    const payload = {
      name: values.name,
      description: values.description || undefined,
      imageUrl: values.imageUrl || undefined,
      recipeId: values.recipeId,
      isVegetarian: values.isVegetarian,
      isVegan: values.isVegan,
      isSpicy: values.isSpicy,
      isGlutenFree: values.isGlutenFree,
      isAvailable: values.isAvailable,
    };

    const result =
      isEdit && item
        ? await updateMenuItemAction(
            item.id,
            menuId,
            workspaceId,
            teamId,
            payload,
          )
        : await createMenuItemAction(
            workspaceId,
            teamId,
            menuId,
            sectionName,
            payload,
          );

    setSubmitting(false);

    if (!result.success) {
      if (result.error.fieldErrors) {
        for (const [field, errors] of Object.entries(
          result.error.fieldErrors,
        )) {
          form.setError(field as keyof CreateMenuItemFormValues, {
            message: errors[0],
          });
        }
      }
      toast.error(result.error.message);
      return;
    }

    toast.success(
      isEdit
        ? `Article « ${values.name} » mis à jour.`
        : `Article « ${values.name} » créé.`,
    );
    onSuccess();
  });

  const errors = form.formState.errors;

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {isEdit ? `Modifier « ${item?.name} »` : "Nouvel article"}
        </DialogTitle>
        <DialogDescription>
          Catégorie : <strong>{sectionName}</strong>
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-4" noValidate>
        <FormField
          htmlFor="mi-name"
          label="Nom commercial"
          required
          error={errors.name?.message}
        >
          <Input
            id="mi-name"
            autoFocus
            autoComplete="off"
            disabled={submitting}
            {...form.register("name")}
            className="h-11"
            aria-invalid={errors.name ? true : undefined}
          />
        </FormField>

        <FormField
          htmlFor="mi-description"
          label="Description"
          hint="Optionnel."
          error={errors.description?.message}
        >
          <Textarea
            id="mi-description"
            rows={2}
            disabled={submitting}
            {...form.register("description")}
          />
        </FormField>

        <FormField
          htmlFor="mi-recipe"
          label="Recette liée"
          hint="Optionnel — la recette fournit les allergènes hérités."
          error={errors.recipeId?.message}
        >
          <select
            id="mi-recipe"
            disabled={submitting}
            value={form.watch("recipeId") ?? ""}
            onChange={(e) =>
              form.setValue("recipeId", e.target.value || null, {
                shouldValidate: true,
              })
            }
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="">— Aucune (Sans recette) —</option>
            {recipes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          htmlFor="mi-image"
          label="URL image"
          hint="Optionnel."
          error={errors.imageUrl?.message}
        >
          <Input
            id="mi-image"
            type="url"
            autoComplete="off"
            disabled={submitting}
            {...form.register("imageUrl")}
            className="h-11"
          />
        </FormField>

        <fieldset className="flex flex-col gap-2 rounded-md border p-3">
          <legend className="px-1 text-xs uppercase text-muted-foreground">
            Caractéristiques
          </legend>
          <div className="grid grid-cols-2 gap-2">
            <CheckBoxField
              label="Végétarien"
              checked={form.watch("isVegetarian")}
              onChange={(v) =>
                form.setValue("isVegetarian", v, { shouldValidate: true })
              }
              disabled={submitting}
            />
            <CheckBoxField
              label="Vegan"
              checked={form.watch("isVegan")}
              onChange={(v) =>
                form.setValue("isVegan", v, { shouldValidate: true })
              }
              disabled={submitting}
            />
            <CheckBoxField
              label="Épicé"
              checked={form.watch("isSpicy")}
              onChange={(v) =>
                form.setValue("isSpicy", v, { shouldValidate: true })
              }
              disabled={submitting}
            />
            <CheckBoxField
              label="Sans gluten"
              checked={form.watch("isGlutenFree")}
              onChange={(v) =>
                form.setValue("isGlutenFree", v, { shouldValidate: true })
              }
              disabled={submitting}
            />
            <CheckBoxField
              label="Disponible (sinon rupture)"
              checked={form.watch("isAvailable")}
              onChange={(v) =>
                form.setValue("isAvailable", v, { shouldValidate: true })
              }
              disabled={submitting}
            />
          </div>
        </fieldset>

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

function CheckBoxField({
  label,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-sm ${
        disabled ? "cursor-not-allowed opacity-60" : "hover:bg-muted"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
        className="h-4 w-4"
      />
      <span>{label}</span>
    </label>
  );
}