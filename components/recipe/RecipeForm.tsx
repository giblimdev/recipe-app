/*
path :           components/recipe/RecipeForm.tsx
tag :            ["recipe", "form", "dialog", "client", "rhf", "zod"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Modale de création/édition d'une recette (multi-sections).
                 - 1 seul resolver Zod (createRecipeSchema).
                 - Sections : Général, Classification (catégorie, cuisine,
                   difficulté, tags), Rendement (servings + yield), Temps
                   (prépa/cuisson/total calculé), Composition
                   (RecipeIngredients), Instructions (RecipeInstructions).
                 - Contenu dans RecipeFormInner (DANS DialogContent) → reset
                   naturel à la fermeture, ZÉRO useEffect.

userStories :    ["*en tant qu'utilisateur je veux créer une recette complète",
                  "*en tant qu'utilisateur je veux modifier une recette existante"]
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
import { Badge } from "@/components/ui/badge";
import { FormField } from "@/components/shared/FormField";
import { RecipeIngredients } from "@/components/recipe/RecipeIngredients";
import { RecipeInstructions } from "@/components/recipe/RecipeInstructions";
import {
  createRecipeSchema,
  slugify,
  UNIT_VALUES,
  type CreateRecipeFormValues,
  type UnitValue,
} from "@/lib/recipe/schemas";
import {
  createRecipeAction,
  updateRecipeAction,
} from "@/actions/recipe/actions";
import type { RecipeRef, RecipeRow } from "@/lib/recipe/types";

export type RecipeFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  workspaceId: string;
  recipe?: RecipeRow;
  ingredientsRef: RecipeRef[];
  onSuccess: () => void;
};

export function RecipeForm({
  open,
  onOpenChange,
  mode,
  workspaceId,
  recipe,
  ingredientsRef,
  onSuccess,
}: RecipeFormProps) {
  const isEdit = mode === "edit" && recipe !== undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-4xl">
        <RecipeFormInner
          key={recipe?.recipeid ?? "new"}
          isEdit={isEdit}
          workspaceId={workspaceId}
          recipe={recipe}
          ingredientsRef={ingredientsRef}
          onOpenChange={onOpenChange}
          onSuccess={onSuccess}
        />
      </DialogContent>
    </Dialog>
  );
}

function RecipeFormInner({
  isEdit,
  workspaceId,
  recipe,
  ingredientsRef,
  onOpenChange,
  onSuccess,
}: {
  isEdit: boolean;
  workspaceId: string;
  recipe?: RecipeRow;
  ingredientsRef: RecipeRef[];
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [categoryInput, setCategoryInput] = useState("");

  const form = useForm<CreateRecipeFormValues>({
    resolver: zodResolver(createRecipeSchema),
    mode: "onChange",
    defaultValues: isEdit && recipe
      ? {
          title: recipe.title,
          slug: recipe.slug,
          description: recipe.description ?? "",
          category: recipe.category ?? "",
          cuisine: recipe.cuisine ?? "",
          difficulty: recipe.difficulty,
          status: recipe.status,
          RecipeCategories: recipe.RecipeCategories,
          servings: recipe.servings,
          yieldQuantity:
            recipe.yieldQuantity === null
              ? null
              : Number(recipe.yieldQuantity),
          yieldUnit: (recipe.yieldUnit as UnitValue | null) ?? null,
          prepMinutes: recipe.prepMinutes,
          cookMinutes: recipe.cookMinutes,
          ingredients: recipe.ingredients.map((i) => ({
            name: i.name,
            description: i.description ?? "",
            ingredientId: i.ingredientId,
            quantity: i.quantity === null ? null : Number(i.quantity),
            unit: (i.unit as UnitValue | null) ?? null,
          })),
          steps: recipe.steps.map((s) => ({
            instruction: s.instruction,
            durationMin: s.durationMin,
          })),
        }
      : {
          title: "",
          slug: "",
          description: "",
          category: "",
          cuisine: "",
          difficulty: "MEDIUM",
          status: "DRAFT",
          RecipeCategories: [],
          servings: null,
          yieldQuantity: null,
          yieldUnit: null,
          prepMinutes: null,
          cookMinutes: null,
          ingredients: [],
          steps: [],
        },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);

    const payload = {
      ...values,
      description: values.description || undefined,
      category: values.category || undefined,
      cuisine: values.cuisine || undefined,
      ingredients: values.ingredients.map((i) => ({
        name: i.name,
        description: i.description || undefined,
        ingredientId: i.ingredientId,
        quantity: i.quantity,
        unit: i.unit,
      })),
    };

    const result =
      isEdit && recipe
        ? await updateRecipeAction(recipe.recipeid, workspaceId, payload)
        : await createRecipeAction(workspaceId, payload);

    setSubmitting(false);

    if (!result.success) {
      if (result.error.fieldErrors) {
        for (const [field, errors] of Object.entries(
          result.error.fieldErrors,
        )) {
          form.setError(field as keyof CreateRecipeFormValues, {
            message: errors[0],
          });
        }
      }
      toast.error(result.error.message);
      return;
    }

    toast.success(
      isEdit
        ? `Recette « ${values.title} » mise à jour.`
        : `Recette « ${values.title} » créée.`,
    );
    onSuccess();
  });

  const errors = form.formState.errors;
  const prep = form.watch("prepMinutes") ?? 0;
  const cook = form.watch("cookMinutes") ?? 0;
  const total = prep + cook;
  const categoriesWatch = form.watch("RecipeCategories");

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {isEdit ? `Modifier « ${recipe?.title} »` : "Nouvelle recette"}
        </DialogTitle>
        <DialogDescription>
          {isEdit
            ? "Modifiez les informations, la composition et les instructions."
            : "Créez une nouvelle recette pour votre workspace."}
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-5" noValidate>
        {/* ---- Général ---- */}
        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium uppercase text-muted-foreground">
            Général
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField
              htmlFor="recipe-title"
              label="Titre"
              required
              error={errors.title?.message}
            >
              <Input
                id="recipe-title"
                autoFocus
                autoComplete="off"
                disabled={submitting}
                {...form.register("title")}
                className="h-11"
                aria-invalid={errors.title ? true : undefined}
              />
            </FormField>
            <FormField
              htmlFor="recipe-slug"
              label="Slug"
              required
              hint="Auto-généré depuis le titre. Éditable."
              error={errors.slug?.message}
            >
              <div className="flex gap-2">
                <Input
                  id="recipe-slug"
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
                      slugify(form.getValues("title")),
                      { shouldValidate: true },
                    )
                  }
                >
                  Générer
                </Button>
              </div>
            </FormField>
          </div>
          <FormField
            htmlFor="recipe-description"
            label="Description"
            hint="Optionnel."
            error={errors.description?.message}
          >
            <Textarea
              id="recipe-description"
              rows={2}
              disabled={submitting}
              {...form.register("description")}
            />
          </FormField>
        </section>

        {/* ---- Classification ---- */}
        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium uppercase text-muted-foreground">
            Classification
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <FormField
              htmlFor="recipe-category"
              label="Catégorie"
              hint="entrée, plat, dessert…"
              error={errors.category?.message}
            >
              <Input
                id="recipe-category"
                disabled={submitting}
                {...form.register("category")}
                className="h-11"
              />
            </FormField>
            <FormField
              htmlFor="recipe-cuisine"
              label="Cuisine"
              hint="française, asiatique…"
              error={errors.cuisine?.message}
            >
              <Input
                id="recipe-cuisine"
                disabled={submitting}
                {...form.register("cuisine")}
                className="h-11"
              />
            </FormField>
            <FormField
              htmlFor="recipe-difficulty"
              label="Difficulté"
              error={errors.difficulty?.message}
            >
              <select
                id="recipe-difficulty"
                disabled={submitting}
                {...form.register("difficulty")}
                className="h-11 w-full rounded-md border bg-background px-3 text-sm"
              >
                <option value="EASY">Facile</option>
                <option value="MEDIUM">Moyen</option>
                <option value="HARD">Difficile</option>
              </select>
            </FormField>
          </div>

          <FormField
            htmlFor="recipe-status"
            label="Statut"
            error={errors.status?.message}
          >
            <select
              id="recipe-status"
              disabled={submitting}
              {...form.register("status")}
              className="h-11 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="DRAFT">Brouillon</option>
              <option value="PUBLISHED">Publiée</option>
              <option value="ARCHIVED">Archivée</option>
            </select>
          </FormField>

          <FormField
            htmlFor="recipe-categories-input"
            label="Tags"
            hint="Vegan, Sans gluten, etc. Entrée ou virgule pour ajouter."
            error={errors.RecipeCategories?.message}
          >
            <div className="flex flex-col gap-2">
              <Input
                id="recipe-categories-input"
                value={categoryInput}
                onChange={(e) => setCategoryInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    const val = categoryInput.trim();
                    if (val && !categoriesWatch.includes(val)) {
                      form.setValue(
                        "RecipeCategories",
                        [...categoriesWatch, val],
                        { shouldValidate: true },
                      );
                    }
                    setCategoryInput("");
                  }
                }}
                disabled={submitting}
                placeholder="Ajouter un tag…"
                className="h-11"
              />
              {categoriesWatch.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {categoriesWatch.map((cat, i) => (
                    <Badge key={`${cat}-${i}`} variant="secondary">
                      {cat}
                      <button
                        type="button"
                        onClick={() =>
                          form.setValue(
                            "RecipeCategories",
                            categoriesWatch.filter((_, idx) => idx !== i),
                            { shouldValidate: true },
                          )
                        }
                        aria-label={`Retirer ${cat}`}
                        className="ml-1 text-xs opacity-70 hover:opacity-100"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </FormField>
        </section>

        {/* ---- Rendement ---- */}
        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium uppercase text-muted-foreground">
            Rendement
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <FormField
              htmlFor="recipe-servings"
              label="Portions"
              hint="Nombre de portions (personnes)."
              error={errors.servings?.message}
            >
              <Input
                id="recipe-servings"
                type="number"
                min="1"
                step="1"
                disabled={submitting}
                {...form.register("servings", {
                  setValueAs: (v) => {
                    if (v === "" || v === null || v === undefined) return null;
                    const n = Number(v);
                    return Number.isFinite(n) ? Math.trunc(n) : null;
                  },
                })}
                className="h-11"
              />
            </FormField>
            <FormField
              htmlFor="recipe-yield-qty"
              label="Quantité produite"
              hint="Rendement physique (ex: 12)."
              error={errors.yieldQuantity?.message}
            >
              <Input
                id="recipe-yield-qty"
                type="number"
                min="0"
                step="0.01"
                disabled={submitting}
                {...form.register("yieldQuantity", {
                  setValueAs: (v) => {
                    if (v === "" || v === null || v === undefined) return null;
                    const n = Number(v);
                    return Number.isFinite(n) ? n : null;
                  },
                })}
                className="h-11"
              />
            </FormField>
            <FormField
              htmlFor="recipe-yield-unit"
              label="Unité de rendement"
              hint="Ex: PIECE, L, KG."
              error={errors.yieldUnit?.message}
            >
              <select
                id="recipe-yield-unit"
                disabled={submitting}
                {...form.register("yieldUnit", {
                  setValueAs: (v) => (v === "" ? null : v),
                })}
                className="h-11 w-full rounded-md border bg-background px-3 text-sm"
              >
                <option value="">—</option>
                {UNIT_VALUES.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
        </section>

        {/* ---- Temps ---- */}
        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium uppercase text-muted-foreground">
            Temps
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <FormField
              htmlFor="recipe-prep"
              label="Préparation (min)"
              error={errors.prepMinutes?.message}
            >
              <Input
                id="recipe-prep"
                type="number"
                min="0"
                step="1"
                disabled={submitting}
                {...form.register("prepMinutes", {
                  setValueAs: (v) => {
                    if (v === "" || v === null || v === undefined) return null;
                    const n = Number(v);
                    return Number.isFinite(n) ? Math.trunc(n) : null;
                  },
                })}
                className="h-11"
              />
            </FormField>
            <FormField
              htmlFor="recipe-cook"
              label="Cuisson (min)"
              error={errors.cookMinutes?.message}
            >
              <Input
                id="recipe-cook"
                type="number"
                min="0"
                step="1"
                disabled={submitting}
                {...form.register("cookMinutes", {
                  setValueAs: (v) => {
                    if (v === "" || v === null || v === undefined) return null;
                    const n = Number(v);
                    return Number.isFinite(n) ? Math.trunc(n) : null;
                  },
                })}
                className="h-11"
              />
            </FormField>
            <FormField htmlFor="recipe-total" label="Total (calculé)">
              <Input
                id="recipe-total"
                value={total > 0 ? `${total} min` : "—"}
                readOnly
                disabled
                className="h-11"
              />
            </FormField>
          </div>
        </section>

        {/* ---- Composition ---- */}
        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium uppercase text-muted-foreground">
            Composition (ingrédients)
          </h3>
          <RecipeIngredients
            form={form}
            ingredientsRef={ingredientsRef}
            disabled={submitting}
          />
        </section>

        {/* ---- Instructions ---- */}
        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium uppercase text-muted-foreground">
            Instructions (étapes)
          </h3>
          <RecipeInstructions form={form} disabled={submitting} />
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