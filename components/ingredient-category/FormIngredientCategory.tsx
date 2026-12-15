/*
path :           components/ingredient-category/FormIngredientCategory.tsx
tag :            ["ingredient-category", "form", "dialog", "client", "rhf", "zod"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Modale de création/édition d'une catégorie d'ingrédient.
                 - 1 seul resolver Zod (createIngredientCategorySchema)
                   utilisé en create ET edit → cohérent, pas d'union TS.
                 - La distinction create/update se fait sur l'action appelée
                   (createIngredientCategoryAction vs updateIngredientCategoryAction).
                 - Le contenu vit dans FormIngredientCategoryInner (DANS
                   DialogContent). Radix démonte DialogContent à la fermeture
                   → reset naturel au prochain open, ZÉRO useEffect.

flow :           useForm(createSchema) → submit →
                 isEdit ? updateAction(id, values) : createAction(values).

ecosystem :      IngredientCategory = [...]
relatedFiles :   ["@/lib/ingredient-category/schemas.ts", "@/actions/ingredient-category/actions.ts"]
imports :        ["react", "react-hook-form", "@hookform/resolvers/zod", "sonner", "@/components/ui/dialog", "@/components/ui/input", "@/components/ui/textarea", "@/components/ui/button", "@/components/shared/FormField", "@/lib/ingredient-category/schemas", "@/actions/ingredient-category/actions", "@/lib/ingredient-category/types"]
exports :        ["FormIngredientCategory", "FormIngredientCategoryProps"]
useBy :          ["@/components/ingredient-category/IngredientCategoriesView.tsx", "@/components/ingredient-category/IngredientCategoryDetailView.tsx"]

userStories :    ["*en tant que super admin je veux créer une catégorie",
                  "*en tant que super admin je veux modifier une catégorie existante"]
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
  createIngredientCategorySchema,
  type CreateIngredientCategoryFormValues,
} from "@/lib/ingredient-category/schemas";
import {
  createIngredientCategoryAction,
  updateIngredientCategoryAction,
} from "@/actions/ingredient-category/actions";
import type { IngredientCategoryRow } from "@/lib/ingredient-category/types";

export type FormIngredientCategoryProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  category?: IngredientCategoryRow;
  onSuccess: () => void;
};

export function FormIngredientCategory({
  open,
  onOpenChange,
  mode,
  category,
  onSuccess,
}: FormIngredientCategoryProps) {
  const isEdit = mode === "edit" && category !== undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        {/* key force un remontage frais si le parent change `category`
            sans fermer le dialog. Le cas fermer/rouvrir est déjà couvert
            par Radix qui démonte DialogContent. */}
        <FormIngredientCategoryInner
          key={category?.id ?? "new"}
          isEdit={isEdit}
          category={category}
          onOpenChange={onOpenChange}
          onSuccess={onSuccess}
        />
      </DialogContent>
    </Dialog>
  );
}

function FormIngredientCategoryInner({
  isEdit,
  category,
  onOpenChange,
  onSuccess,
}: {
  isEdit: boolean;
  category?: IngredientCategoryRow;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<CreateIngredientCategoryFormValues>({
    resolver: zodResolver(createIngredientCategorySchema),
    mode: "onChange",
    defaultValues: {
      name: category?.name ?? "",
      description: category?.description ?? "",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);

    const payload = {
      name: values.name,
      description: values.description || undefined,
    };

    const result =
      isEdit && category
        ? await updateIngredientCategoryAction(category.id, payload)
        : await createIngredientCategoryAction(payload);

    setSubmitting(false);

    if (!result.success) {
      if (result.error.fieldErrors) {
        for (const [field, errors] of Object.entries(
          result.error.fieldErrors,
        )) {
          form.setError(field as keyof CreateIngredientCategoryFormValues, {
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
            : "Nouvelle catégorie d'ingrédient"}
        </DialogTitle>
        <DialogDescription>
          {isEdit
            ? "Modifiez le nom ou la description de la catégorie."
            : "Créez une nouvelle catégorie pour organiser vos ingrédients."}
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-4" noValidate>
        <FormField
          htmlFor="category-name"
          label="Nom"
          required
          error={errors.name?.message}
        >
          <Input
            id="category-name"
            autoFocus
            autoComplete="off"
            disabled={submitting}
            {...form.register("name")}
            className="h-11"
            aria-invalid={errors.name ? true : undefined}
          />
        </FormField>

        <FormField
          htmlFor="category-description"
          label="Description"
          hint="Optionnel."
          error={errors.description?.message}
        >
          <Textarea
            id="category-description"
            rows={3}
            disabled={submitting}
            {...form.register("description")}
          />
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