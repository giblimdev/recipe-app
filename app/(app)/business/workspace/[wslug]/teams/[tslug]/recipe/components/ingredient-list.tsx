/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-list.tsx
tag :            ["component", "ingredient", "list", "field-array", "dnd", "client"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Liste éditable d'ingrédients avec useFieldArray. Utilise le
                 type INPUT de recipeCreateSchema (z.input) pour rester
                 compatible avec le useForm<z.input, unknown, z.output> du
                 parent — difficulty/status/displayOrder sont optionnels dans
                 l'état du formulaire avant validation. Chaque ligne combine
                 IngredientPicker (nom + lien référentiel) et QuantityInput
                 (quantité + unité + conversion). Réordonnancement par drag
                 HTML5 + boutons ↑/↓ accessibles.

flow:            fields → map(index) → row → DnD handlers → move(from, to) →
                 useFieldArray.move. Controller imbriqués pour ingredientId /
                 name / unit / quantity.

ecosystem:       Recipe = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-list.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-picker.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/quantity-input.tsx",
                   "@/lib/validations/recipe.ts",
                 ]
relatedFiles:    ["react-hook-form",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-picker.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/quantity-input.tsx",
                  "@/components/ui/button.tsx",
                  "@/lib/validations/recipe.ts"]
imports:         ["react",
                  "react-hook-form",
                  "zod",
                  "@/components/ui/button",
                  "@/lib/utils",
                  "@/lib/validations/recipe",
                  "@/lib/generated/prisma/client",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-picker",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/quantity-input"]
exports:         ["IngredientList", "IngredientListProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx"]

userStories:     ["*en tant qu'utilisateur je veux réordonner mes ingrédients et voir immédiatement leur coût calculé"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import { useState } from "react";
import {
  Controller,
  useFieldArray,
  type Control,
  type FieldErrors,
} from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { recipeCreateSchema } from "@/lib/validations/recipe";
import type { Unit } from "@/lib/generated/prisma/client";
import { IngredientPicker } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-picker";
import { QuantityInput } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/quantity-input";

/**
 * IMPORTANT : type INPUT (z.input), pas OUTPUT (z.output).
 * Le parent utilise useForm<z.input, unknown, z.output> — les champs
 * .default() (difficulty, status, displayOrder) sont optionnels dans
 * l'état du formulaire avant parsing zod.
 */
type RecipeFormInput = z.input<typeof recipeCreateSchema>;

export type IngredientListProps = {
  control: Control<RecipeFormInput>;
  name?: "ingredients";
  disabled?: boolean;
  className?: string;
  errors?: FieldErrors<RecipeFormInput>["ingredients"];
};

const MAX_INGREDIENTS = 200;

function emptyRow() {
  return {
    name: "",
    description: undefined,
    quantity: null,
    unit: null,
    displayOrder: 0,
    ingredientId: null,
  };
}

export function IngredientList({
  control,
  name = "ingredients",
  disabled = false,
  className,
  errors,
}: IngredientListProps) {
  const { fields, append, remove, move } = useFieldArray({
    control,
    name,
  });
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const reorder = (from: number, to: number) => {
    if (to < 0 || to >= fields.length || from === to) return;
    move(from, to);
  };

  const onDrop = (targetIndex: number) => {
    if (dragIndex == null || dragIndex === targetIndex) {
      setDragIndex(null);
      setOverIndex(null);
      return;
    }
    reorder(dragIndex, targetIndex);
    setDragIndex(null);
    setOverIndex(null);
  };

  return (
    <section className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Ingrédients</h3>
        <span className="text-xs text-muted-foreground">
          {fields.length} / {MAX_INGREDIENTS}
        </span>
      </div>

      {fields.length === 0 && (
        <p className="rounded-md border border-dashed bg-muted/30 px-3 py-6 text-center text-sm text-muted-foreground">
          Aucun ingrédient. Cliquez sur « Ajouter un ingrédient ».
        </p>
      )}

      <ul className="flex flex-col gap-3">
        {fields.map((field, index) => {
          const rowErrors = Array.isArray(errors) ? errors[index] : undefined;
          return (
            <li
              key={field.id}
              draggable={!disabled}
              onDragStart={() => setDragIndex(index)}
              onDragOver={(event) => {
                event.preventDefault();
                setOverIndex(index);
              }}
              onDragLeave={() =>
                setOverIndex((current) => (current === index ? null : current))
              }
              onDrop={() => onDrop(index)}
              className={cn(
                "flex flex-col gap-2 rounded-md border bg-card p-3 transition-colors",
                overIndex === index && dragIndex !== null && "border-primary bg-primary/5",
                dragIndex === index && "opacity-60",
              )}
            >
              <div className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-2 cursor-grab select-none text-muted-foreground"
                  title="Glisser pour réordonner"
                >
                  ⠿
                </span>

                <div className="flex-1">
                  <Controller
                    control={control}
                    name={`${name}.${index}.ingredientId` as const}
                    render={({ field: ingredientIdField }) => (
                      <Controller
                        control={control}
                        name={`${name}.${index}.name` as const}
                        render={({ field: nameField }) => (
                          <Controller
                            control={control}
                            name={`${name}.${index}.unit` as const}
                            render={({ field: unitField }) => (
                              <IngredientPicker
                                value={{
                                  ingredientId: ingredientIdField.value ?? null,
                                  name: nameField.value ?? "",
                                  defaultUnit: (unitField.value as Unit | null) ?? null,
                                  unitPrice: null,
                                }}
                                onChange={(next) => {
                                  ingredientIdField.onChange(next.ingredientId);
                                  nameField.onChange(next.name);
                                  if (next.defaultUnit != null) {
                                    unitField.onChange(next.defaultUnit);
                                  }
                                }}
                                disabled={disabled}
                                error={rowErrors?.name?.message}
                              />
                            )}
                          />
                        )}
                      />
                    )}
                  />
                </div>

                <div className="flex shrink-0 flex-col gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Monter"
                    onClick={() => reorder(index, index - 1)}
                    disabled={disabled || index === 0}
                  >
                    ↑
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Descendre"
                    onClick={() => reorder(index, index + 1)}
                    disabled={disabled || index === fields.length - 1}
                  >
                    ↓
                  </Button>
                </div>
              </div>

              <div className="pl-6">
                <Controller
                  control={control}
                  name={`${name}.${index}.quantity` as const}
                  render={({ field: quantityField }) => (
                    <Controller
                      control={control}
                      name={`${name}.${index}.unit` as const}
                      render={({ field: unitField }) => (
                        <QuantityInput
                          value={quantityField.value ?? null}
                          onChange={quantityField.onChange}
                          unit={(unitField.value as Unit | null) ?? null}
                          onUnitChange={(next) => unitField.onChange(next)}
                          error={rowErrors?.quantity?.message}
                          disabled={disabled}
                          label="Quantité"
                        />
                      )}
                    />
                  )}
                />

                <div className="mt-2 flex justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => remove(index)}
                    disabled={disabled}
                  >
                    Supprimer
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || fields.length >= MAX_INGREDIENTS}
          onClick={() => append(emptyRow())}
        >
          + Ajouter un ingrédient
        </Button>
      </div>
    </section>
  );
}