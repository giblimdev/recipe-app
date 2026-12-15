/*
path :           components/ingredient/IngredientForm.tsx
tag :            ["ingredient", "form", "dialog", "client", "rhf", "zod"]
projectId :      <UltimateBaseApp>
type :           component 
generic :        false

role :           Modale de création/édition d'un ingrédient.
                 - 1 resolver Zod unique (createIngredientSchema).
                 - unitPrice : register avec valueAsNumber: true → convertit
                   la string DOM en number avant Zod.
                 - Sections : Général, Classification (catégories + allergènes),
                   Coût (prix + unité).
                 - Contenu dans IngredientFormInner (DANS DialogContent) →
                   Radix démonte à la fermeture → reset naturel sans useEffect.

flow :           useForm(createIngredientSchema) → submit →
                 isEdit ? updateIngredientAction(id, workspaceId, payload)
                        : createIngredientAction(workspaceId, payload).

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/lib/ingredient/schemas.ts", "@/actions/ingredient/actions.ts", "@/components/ingredient/IngredientAllergensSelect.tsx", "@/components/ingredient/IngredientCategorySelect.tsx"]
imports :        ["react", "react-hook-form", "@hookform/resolvers/zod", "sonner", "@/components/ui/dialog", "@/components/ui/input", "@/components/ui/textarea", "@/components/ui/button", "@/components/shared/FormField", "@/components/ingredient/IngredientAllergensSelect", "@/components/ingredient/IngredientCategorySelect", "@/lib/ingredient/schemas", "@/actions/ingredient/actions", "@/lib/ingredient/types"]
exports :        ["IngredientForm", "IngredientFormProps"]
useBy :          ["@/components/ingredient/IngredientsView.tsx", "@/components/ingredient/IngredientDetailView.tsx"]

userStories :    ["*en tant qu'utilisateur je veux créer un ingrédient",
                  "*en tant qu'utilisateur je veux modifier un ingrédient existant"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true 
*/

"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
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
import { IngredientAllergensSelect } from "@/components/ingredient/IngredientAllergensSelect";
import { IngredientCategorySelect } from "@/components/ingredient/IngredientCategorySelect";
import {
  createIngredientSchema,
  type CreateIngredientFormValues,
  UNIT_VALUES,
} from "@/lib/ingredient/schemas";
import {
  createIngredientAction,
  updateIngredientAction,
} from "@/actions/ingredient/actions";
import type { IngredientRef, IngredientRow } from "@/lib/ingredient/types";

export type IngredientFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  workspaceId: string;
  ingredient?: IngredientRow;
  allergens: IngredientRef[];
  categories: IngredientRef[];
  onSuccess: () => void;
};

export function IngredientForm({
  open,
  onOpenChange,
  mode,
  workspaceId,
  ingredient,
  allergens,
  categories,
  onSuccess,
}: IngredientFormProps) {
  const isEdit = mode === "edit" && ingredient !== undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <IngredientFormInner
          key={ingredient?.id ?? "new"}
          isEdit={isEdit}
          workspaceId={workspaceId}
          ingredient={ingredient}
          allergens={allergens}
          categories={categories}
          onOpenChange={onOpenChange}
          onSuccess={onSuccess}
        />
      </DialogContent>
    </Dialog>
  );
}

function IngredientFormInner({
  isEdit,
  workspaceId,
  ingredient,
  allergens,
  categories,
  onOpenChange,
  onSuccess,
}: {
  isEdit: boolean;
  workspaceId: string;
  ingredient?: IngredientRow;
  allergens: IngredientRef[];
  categories: IngredientRef[];
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<CreateIngredientFormValues>({
    resolver: zodResolver(createIngredientSchema),
    mode: "onChange",
    defaultValues: {
      name: ingredient?.name ?? "",
      description: ingredient?.description ?? "",
      unitPrice: ingredient ? Number(ingredient.unitPrice) : 0,
      defaultUnit:
        (ingredient?.defaultUnit as CreateIngredientFormValues["defaultUnit"]) ??
        null,
      categoryIds: ingredient?.categories.map((c) => c.id) ?? [],
      allergenIds: ingredient?.allergens.map((a) => a.id) ?? [],
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);

    const payload = {
      name: values.name,
      description: values.description || undefined,
      unitPrice: values.unitPrice,
      defaultUnit: values.defaultUnit ?? null,
      categoryIds: values.categoryIds,
      allergenIds: values.allergenIds,
    };

    const result =
      isEdit && ingredient
        ? await updateIngredientAction(ingredient.id, workspaceId, payload)
        : await createIngredientAction(workspaceId, payload);

    setSubmitting(false);

    if (!result.success) {
      if (result.error.fieldErrors) {
        for (const [field, errors] of Object.entries(result.error.fieldErrors)) {
          form.setError(field as keyof CreateIngredientFormValues, {
            message: errors[0],
          });
        }
      }
      toast.error(result.error.message);
      return;
    }

    toast.success(
      isEdit
        ? `Ingrédient « ${values.name} » mis à jour.`
        : `Ingrédient « ${values.name} » créé.`,
    );
    onSuccess();
  });

  const errors = form.formState.errors;

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {isEdit ? `Modifier « ${ingredient?.name} »` : "Nouvel ingrédient"}
        </DialogTitle>
        <DialogDescription>
          {isEdit
            ? "Modifiez les informations de l'ingrédient."
            : "Ajoutez un ingrédient à votre workspace."}
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-5" noValidate>
        {/* Section Général */}
        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium uppercase text-muted-foreground">
            Général
          </h3>
          <FormField
            htmlFor="ingredient-name"
            label="Nom"
            required
            error={errors.name?.message}
          >
            <Input
              id="ingredient-name"
              autoFocus
              autoComplete="off"
              disabled={submitting}
              {...form.register("name")}
              className="h-11"
              aria-invalid={errors.name ? true : undefined}
            />
          </FormField>
          <FormField
            htmlFor="ingredient-description"
            label="Description"
            hint="Optionnel."
            error={errors.description?.message}
          >
            <Textarea
              id="ingredient-description"
              rows={2}
              disabled={submitting}
              {...form.register("description")}
            />
          </FormField>
        </section>

        {/* Section Classification */}
        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium uppercase text-muted-foreground">
            Classification
          </h3>
          <FormField
            htmlFor="ingredient-categories"
            label="Catégories"
            hint="Sélectionnez une ou plusieurs catégories."
            error={errors.categoryIds?.message}
          >
            <Controller
              control={form.control}
              name="categoryIds"
              render={({ field }) => (
                <IngredientCategorySelect
                  id="ingredient-categories"
                  categories={categories}
                  value={field.value}
                  onChange={field.onChange}
                  disabled={submitting}
                />
              )}
            />
          </FormField>
          <FormField
            htmlFor="ingredient-allergens"
            label="Allergènes"
            hint="Sélectionnez les allergènes présents."
            error={errors.allergenIds?.message}
          >
            <Controller
              control={form.control}
              name="allergenIds"
              render={({ field }) => (
                <IngredientAllergensSelect
                  id="ingredient-allergens"
                  allergens={allergens}
                  value={field.value}
                  onChange={field.onChange}
                  disabled={submitting}
                />
              )}
            />
          </FormField>
        </section>

        {/* Section Coût */}
        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium uppercase text-muted-foreground">
            Coût
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField
              htmlFor="ingredient-price"
              label="Prix unitaire (€)"
              required
              error={errors.unitPrice?.message}
            >
              <Input
                id="ingredient-price"
                type="number"
                step="0.01"
                min="0"
                inputMode="decimal"
                disabled={submitting}
                // ⚠️ valueAsNumber: true → RHF lit input.valueAsNumber (number)
                // au lieu de input.value (string). Compatible avec z.number().
                {...form.register("unitPrice", { valueAsNumber: true })}
                className="h-11"
                aria-invalid={errors.unitPrice ? true : undefined}
              />
            </FormField>
            <FormField
              htmlFor="ingredient-unit"
              label="Unité par défaut"
              hint="Optionnel."
              error={errors.defaultUnit?.message}
            >
              <select
                id="ingredient-unit"
                disabled={submitting}
                {...form.register("defaultUnit", {
                  setValueAs: (v) => (v === "" ? null : v),
                })}
                className="h-11 w-full rounded-md border bg-background px-3 text-sm"
              >
                <option value="">— Aucune —</option>
                {UNIT_VALUES.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
        </section>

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