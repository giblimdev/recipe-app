/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx
tag :            ["component", "recipe", "form", "rhf", "zod", "client-safe"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Formulaire complet recette. RHF + zodResolver(recipeCreateSchema)
                 avec les 3 génériques (Input, Context, Output). CLIENT-SAFE :
                 aucun import Prisma runtime. Assemble IngredientList,
                 IngredientsJsonEditor (éditeur JSON copiable qui préserve
                 les ids d'ingrédients), StepList et ImageUpload.

flow:            useForm<z.input, unknown, z.output> → submit → payload
                 normalisé (displayOrder = index) → Server Action → succès :
                 router.push(detail) ; échec : setError des fieldErrors.

ecosystem:       Recipe = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-list.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredients-json-editor.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/step-list.tsx",
                   "@/lib/constants.ts",
                   "@/lib/validations/recipe.ts",
                 ]
relatedFiles:    ["react-hook-form",
                  "@hookform/resolvers",
                  "@/lib/validations/recipe.ts",
                  "@/lib/constants.ts"]
imports:         ["react",
                  "next/navigation",
                  "react-hook-form",
                  "@hookform/resolvers/zod",
                  "zod",
                  "@/components/ui/button",
                  "@/components/ui/input",
                  "@/components/ui/label",
                  "@/components/ui/select",
                  "@/components/ui/textarea",
                  "@/lib/validations/recipe",
                  "@/lib/constants",
                  "@/lib/utils",
                  "@/lib/generated/prisma/client",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-list",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredients-json-editor",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/step-list",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ui/image-upload"]
exports:         ["RecipeForm", "RecipeFormProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/new/page.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/[rslug]/edit/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux créer une recette complète (ingrédients + étapes) dans un seul formulaire",
                  "*en tant qu'utilisateur je veux éditer le JSON des ingrédients et préserver les ids existants"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  recipeCreateSchema,
  type RecipeCreateInput,
} from "@/lib/validations/recipe";
import {
  DIFFICULTIES,
  DIFFICULTY_META,
  RECIPE_CATEGORY_SUGGESTIONS,
  RECIPE_CUISINE_SUGGESTIONS,
  RECIPE_STATUSES,
  RECIPE_STATUS_META,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Difficulty, RecipeStatus } from "@/lib/generated/prisma/client";
import {
  createRecipeAction,
  updateRecipeAction,
} from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe";
import { IngredientList } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-list";
import { IngredientsJsonEditor } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredients-json-editor";
import { StepList } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/step-list";
import { ImageUpload } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ui/image-upload";

type RecipeFormInput = z.input<typeof recipeCreateSchema>;
type RecipeFormOutput = z.output<typeof recipeCreateSchema>;

const DEFAULT_DIFFICULTY = "MEDIUM" satisfies Difficulty;
const DEFAULT_STATUS = "DRAFT" satisfies RecipeStatus;

export type RecipeFormProps = {
  mode: "create" | "edit";
  wslug: string;
  tslug: string;
  recipeId?: string;
  defaultValues?: Partial<RecipeCreateInput>;
  className?: string;
};

const emptyDefaults: RecipeCreateInput = {
  title: "",
  slug: undefined,
  description: undefined,
  imageUrl: undefined,
  category: undefined,
  cuisine: undefined,
  difficulty: DEFAULT_DIFFICULTY,
  language: "fr",
  servings: null,
  yieldQuantity: null,
  yieldUnit: null,
  unitEstimatedCost: null,
  status: DEFAULT_STATUS,
  prepMinutes: null,
  cookMinutes: null,
  ingredients: [],
  steps: [],
};

export function RecipeForm({
  mode,
  wslug,
  tslug,
  recipeId,
  defaultValues,
  className,
}: RecipeFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<RecipeFormInput, unknown, RecipeFormOutput>({
    resolver: zodResolver(recipeCreateSchema),
    defaultValues: { ...emptyDefaults, ...defaultValues },
    mode: "onBlur",
  });

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    watch,
    control,
    formState: { errors, isSubmitting, isDirty },
  } = form;

  const imageUrl = watch("imageUrl") ?? null;

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    const payload: RecipeFormOutput = {
      ...values,
      ingredients: values.ingredients.map((ing, index) => ({
        ...ing,
        displayOrder: index,
      })),
      steps: values.steps.map((step, index) => ({
        ...step,
        displayOrder: index,
      })),
    };

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createRecipeAction(wslug, tslug, payload)
          : await updateRecipeAction(wslug, tslug, { ...payload, id: recipeId });

      if (result.success) {
        router.push(
          `/business/workspace/${wslug}/teams/${tslug}/recipe/${result.data.slug}`,
        );
        router.refresh();
        return;
      }

      if (result.fieldErrors) {
        for (const [path, messages] of Object.entries(result.fieldErrors)) {
          setError(path as never, { type: "server", message: messages[0] });
        }
      }
      setServerError(result.error);
    });
  });

  return (
    <form onSubmit={onSubmit} className={cn("flex flex-col gap-6", className)} noValidate>
      {serverError && (
        <div
          role="alert"
          className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {serverError}
        </div>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">Informations générales</h2>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="title">Titre</Label>
          <Input
            id="title"
            {...register("title")}
            aria-invalid={errors.title ? true : undefined}
            className={cn(errors.title && "border-destructive")}
          />
          {errors.title?.message && (
            <p role="alert" className="text-xs text-destructive">
              {errors.title.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" rows={3} {...register("description")} />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label>Image de couverture</Label>
            <ImageUpload
              value={imageUrl ?? null}
              onChange={(url) =>
                setValue("imageUrl", url ?? undefined, { shouldDirty: true })
              }
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="category">Catégorie</Label>
            <Input
              id="category"
              list="recipe-categories"
              {...register("category")}
              placeholder="Plat principal…"
            />
            <datalist id="recipe-categories">
              {RECIPE_CATEGORY_SUGGESTIONS.map((v) => (
                <option key={v} value={v} />
              ))}
            </datalist>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cuisine">Cuisine</Label>
            <Input
              id="cuisine"
              list="recipe-cuisines"
              {...register("cuisine")}
              placeholder="Française…"
            />
            <datalist id="recipe-cuisines">
              {RECIPE_CUISINE_SUGGESTIONS.map((v) => (
                <option key={v} value={v} />
              ))}
            </datalist>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Difficulté</Label>
            <Select
              value={watch("difficulty") ?? DEFAULT_DIFFICULTY}
              onValueChange={(v) =>
                setValue("difficulty", v as Difficulty, { shouldDirty: true })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DIFFICULTIES.map((d) => (
                  <SelectItem key={d} value={d}>
                    {DIFFICULTY_META[d].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Statut</Label>
            <Select
              value={watch("status") ?? DEFAULT_STATUS}
              onValueChange={(v) =>
                setValue("status", v as RecipeStatus, { shouldDirty: true })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RECIPE_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {RECIPE_STATUS_META[s].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">Rendement & temps</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="servings">Portions</Label>
            <Input
              id="servings"
              type="number"
              inputMode="numeric"
              min={1}
              {...register("servings", {
                setValueAs: (v) => (v === "" || v == null ? null : Number(v)),
              })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="prepMinutes">Préparation (min)</Label>
            <Input
              id="prepMinutes"
              type="number"
              inputMode="numeric"
              min={0}
              {...register("prepMinutes", {
                setValueAs: (v) => (v === "" || v == null ? null : Number(v)),
              })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cookMinutes">Cuisson (min)</Label>
            <Input
              id="cookMinutes"
              type="number"
              inputMode="numeric"
              min={0}
              {...register("cookMinutes", {
                setValueAs: (v) => (v === "" || v == null ? null : Number(v)),
              })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="unitEstimatedCost">Coût estimé (€/pers.)</Label>
            <Input
              id="unitEstimatedCost"
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              {...register("unitEstimatedCost", {
                setValueAs: (v) => (v === "" || v == null ? null : Number(v)),
              })}
            />
          </div>
        </div>
      </section>

      <IngredientList
        control={control}
        errors={errors.ingredients as never}
        disabled={isSubmitting || isPending}
      />

      <IngredientsJsonEditor
        ingredients={watch("ingredients")}
        onApply={(next) =>
          setValue("ingredients", next, {
            shouldDirty: true,
            shouldValidate: true,
          })
        }
        disabled={isSubmitting || isPending}
      />

      <StepList
        control={control}
        register={register}
        errors={errors.steps}
        disabled={isSubmitting || isPending}
      />

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.back()}
          disabled={isSubmitting || isPending}
        >
          Annuler
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting || isPending || (!isDirty && mode === "edit")}
        >
          {isSubmitting || isPending
            ? "Enregistrement…"
            : mode === "create"
              ? "Créer la recette"
              : "Enregistrer"}
        </Button>
      </div>
    </form>
  );
}