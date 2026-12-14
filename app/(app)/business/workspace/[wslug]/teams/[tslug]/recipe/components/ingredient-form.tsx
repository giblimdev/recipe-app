/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-form.tsx
tag :            ["component", "ingredient", "form", "rhf", "zod", "client"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Formulaire de création / édition d'ingrédient. Gère : nom,
                 description, image, unité par défaut, prix unitaire,
                 sélection multi-allergènes et multi-catégories via
                 checkboxes. Appelle createIngredientAction /
                 updateIngredientAction et redirige vers la page de détail en
                 cas de succès.
                 CLIENT-SAFE : imports Prisma en `import type` uniquement,
                 itération sur UNITS de lib/constants.ts.
                 useForm utilise les 3 génériques (Input, Context, Output)
                 car ingredientSchema contient des .default() → z.input ≠
                 z.output.
                 Allergènes et catégories sont affichés en GRILLE responsive
                 (1 / 2 / 3 colonnes) au lieu d'une longue liste verticale,
                 avec scroll interne et hauteur max conservés.

flow:            useForm(ingredientSchema) → submit → action → succès :
                 router.push(détail) ; échec : setError + serverError.

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/lib/validations/ingredient.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ui/image-upload.tsx",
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
                  "@/lib/utils",
                  "@/lib/constants",
                  "@/lib/validations/ingredient",
                  "@/lib/generated/prisma/client",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ui/image-upload"]
exports:         ["IngredientForm",
                  "IngredientFormProps",
                  "AllergenOption",
                  "CategoryOption"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/new/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux créer un ingrédient avec ses allergènes et catégories"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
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
import { cn } from "@/lib/utils";
import { UNIT_META, UNITS } from "@/lib/constants";
import type { Unit } from "@/lib/generated/prisma/client";
import {
  ingredientSchema,
  type IngredientInput,
} from "@/lib/validations/ingredient";
import {
  createIngredientAction,
  updateIngredientAction,
} from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo";
import { ImageUpload } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ui/image-upload";

// z.input : ce que le formulaire manipule pendant la saisie (champs avec
// .default() → optionnels). z.output : ce qui sort après parsing Zod (champs
// requis). Les deux sont nécessaires pour satisfaire zodResolver.
type IngredientFormInput = z.input<typeof ingredientSchema>;
type IngredientFormOutput = z.output<typeof ingredientSchema>;

export type AllergenOption = {
  id: string;
  name: string;
  description: string | null;
  displayOrder: number;
};

export type CategoryOption = {
  id: string;
  name: string;
  description: string | null;
  displayOrder: number;
};

export type IngredientFormProps = {
  mode: "create" | "edit";
  wslug: string;
  tslug: string;
  ingredientId?: string;
  defaultValues?: Partial<IngredientInput>;
  allergens: AllergenOption[];
  categories: CategoryOption[];
  className?: string;
};

const emptyDefaults: IngredientFormOutput = {
  name: "",
  description: undefined,
  imageUrl: undefined,
  defaultUnit: null,
  unitPrice: 0,
  displayOrder: 0,
  allergenIds: [],
  categoryIds: [],
};

export function IngredientForm({
  mode,
  wslug,
  tslug,
  ingredientId,
  defaultValues,
  allergens,
  categories,
  className,
}: IngredientFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<IngredientFormInput, unknown, IngredientFormOutput>({
    resolver: zodResolver(ingredientSchema),
    defaultValues: { ...emptyDefaults, ...defaultValues },
    mode: "onBlur",
  });

  const {
    register,
    handleSubmit,
    control,
    watch,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = form;

  const imageUrl = watch("imageUrl") ?? null;
  const basePath = `/business/workspace/${wslug}/teams/${tslug}/recipe/ingredients`;

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      const result =
        mode === "create"
          ? await createIngredientAction(wslug, tslug, values)
          : await updateIngredientAction(wslug, tslug, ingredientId!, values);

      if (result.success) {
        router.push(`${basePath}/${result.data.id}`);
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
    <form
      onSubmit={onSubmit}
      className={cn("flex flex-col gap-6", className)}
      noValidate
    >
      {serverError && (
        <div
          role="alert"
          className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {serverError}
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="name">Nom</Label>
          <Input
            id="name"
            {...register("name")}
            aria-invalid={errors.name ? true : undefined}
            className={cn(errors.name && "border-destructive")}
          />
          {errors.name?.message && (
            <p role="alert" className="text-xs text-destructive">
              {errors.name.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" rows={3} {...register("description")} />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label>Image</Label>
          <ImageUpload
            value={imageUrl ?? null}
            onChange={(url) =>
              setValue("imageUrl", url ?? undefined, { shouldDirty: true })
            }
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>Unité par défaut</Label>
          <Select
            value={watch("defaultUnit") ?? "__none__"}
            onValueChange={(value) =>
              setValue(
                "defaultUnit",
                value === "__none__" ? null : (value as Unit),
                { shouldDirty: true },
              )
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__none__">Aucune</SelectItem>
              {UNITS.map((unit) => (
                <SelectItem key={unit} value={unit}>
                  {UNIT_META[unit].label} ({UNIT_META[unit].symbol})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="unitPrice">Prix unitaire (€)</Label>
          <Input
            id="unitPrice"
            type="number"
            inputMode="decimal"
            min={0}
            step="0.01"
            {...register("unitPrice", {
              setValueAs: (v) => (v === "" || v == null ? 0 : Number(v)),
            })}
            aria-invalid={errors.unitPrice ? true : undefined}
            className={cn(errors.unitPrice && "border-destructive")}
          />
          {errors.unitPrice?.message && (
            <p role="alert" className="text-xs text-destructive">
              {errors.unitPrice.message}
            </p>
          )}
        </div>
      </section>

      {/* Allergènes — grille responsive 1 / 2 / 3 colonnes */}
      <Controller
        control={control}
        name="allergenIds"
        render={({ field }) => {
          const selected = field.value ?? [];
          return (
            <section className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Label>Allergènes</Label>
                {allergens.length > 0 && (
                  <span className="text-xs text-muted-foreground">
                    {selected.length} sélectionné
                    {selected.length > 1 ? "s" : ""} / {allergens.length}
                  </span>
                )}
              </div>
              <div className="max-h-56 overflow-y-auto rounded-md border p-3">
                {allergens.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    Aucun allergène disponible.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2 md:grid-cols-3">
                    {allergens.map((allergen) => {
                      const checked = selected.includes(allergen.id);
                      return (
                        <label
                          key={allergen.id}
                          className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-sm transition-colors hover:bg-muted/50"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(event) => {
                              const next = event.target.checked
                                ? [...selected, allergen.id]
                                : selected.filter((id) => id !== allergen.id);
                              field.onChange(next);
                            }}
                            className="size-4 shrink-0 rounded border"
                          />
                          <span className="truncate">{allergen.name}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          );
        }}
      />

      {/* Catégories — grille responsive 1 / 2 / 3 colonnes */}
      <Controller
        control={control}
        name="categoryIds"
        render={({ field }) => {
          const selected = field.value ?? [];
          return (
            <section className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Label>Catégories</Label>
                {categories.length > 0 && (
                  <span className="text-xs text-muted-foreground">
                    {selected.length} sélectionnée
                    {selected.length > 1 ? "s" : ""} / {categories.length}
                  </span>
                )}
              </div>
              <div className="max-h-56 overflow-y-auto rounded-md border p-3">
                {categories.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    Aucune catégorie disponible.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2 md:grid-cols-3">
                    {categories.map((category) => {
                      const checked = selected.includes(category.id);
                      return (
                        <label
                          key={category.id}
                          className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-sm transition-colors hover:bg-muted/50"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(event) => {
                              const next = event.target.checked
                                ? [...selected, category.id]
                                : selected.filter((id) => id !== category.id);
                              field.onChange(next);
                            }}
                            className="size-4 shrink-0 rounded border"
                          />
                          <span className="truncate">{category.name}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          );
        }}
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
        <Button type="submit" disabled={isSubmitting || isPending}>
          {isSubmitting || isPending
            ? "Enregistrement…"
            : mode === "create"
              ? "Créer l'ingrédient"
              : "Enregistrer"}
        </Button>
      </div>
    </form>
  );
}
