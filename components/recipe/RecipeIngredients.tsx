/*
path :           components/recipe/RecipeIngredients.tsx
tag :            ["recipe", "form", "ingredients", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Section éditable de la composition (ingrédients) du
                 RecipeForm. Utilise useFieldArray de RHF. Chaque ligne :
                 - select ingrédient (workspace ingredients + option "Libre")
                 - nom (auto-rempli si ref choisi, éditable sinon)
                 - quantité (valueAsNumber: true)
                 - unité (select UNIT_VALUES)
                 - description (optionnel)
                 - actions : ↑ ↓ Supprimer
                 + bouton "Ajouter un ingrédient".

                 Auto-fill : si l'utilisateur choisit un ingrédient référencé,
                 le nom + defaultUnit sont copiés dans la ligne (UX).

userStories :    ["*en tant qu'utilisateur je veux composer une recette avec des ingrédients",
                  "*en tant qu'utilisateur je veux réordonner les ingrédients dans la composition"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  UNIT_VALUES,
  type CreateRecipeFormValues,
  type UnitValue,
} from "@/lib/recipe/schemas";
import type { RecipeRef } from "@/lib/recipe/types";

export type RecipeIngredientsProps = {
  form: UseFormReturn<CreateRecipeFormValues>;
  ingredientsRef: RecipeRef[];
  disabled?: boolean;
};

export function RecipeIngredients({
  form,
  ingredientsRef,
  disabled,
}: RecipeIngredientsProps) {
  const array = useFieldArray({
    control: form.control,
    name: "ingredients",
  });

  return (
    <div className="flex flex-col gap-3">
      {array.fields.length === 0 && (
        <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
          Aucun ingrédient. Cliquez sur « Ajouter un ingrédient » ci-dessous.
        </p>
      )}

      {array.fields.map((field, index) => {
        const currentIngredientId = form.watch(
          `ingredients.${index}.ingredientId`,
        );
        return (
          <div
            key={field.id}
            className="flex flex-col gap-2 rounded-md border p-3 sm:flex-row sm:items-start"
          >
            <div className="flex-1 flex flex-col gap-2">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <select
                  aria-label="Ingrédient référencé"
                  value={currentIngredientId ?? ""}
                  onChange={(e) => {
                    const val = e.target.value || null;
                    form.setValue(
                      `ingredients.${index}.ingredientId`,
                      val,
                      { shouldValidate: true },
                    );
                    if (val) {
                      const ing = ingredientsRef.find((i) => i.id === val);
                      if (ing) {
                        form.setValue(
                          `ingredients.${index}.name`,
                          ing.name,
                          { shouldValidate: true },
                        );
                        if (ing.defaultUnit) {
                          form.setValue(
                            `ingredients.${index}.unit`,
                            ing.defaultUnit as UnitValue,
                            { shouldValidate: true },
                          );
                        }
                      }
                    }
                  }}
                  disabled={disabled}
                  className="h-11 rounded-md border bg-background px-3 text-sm"
                >
                  <option value="">— Ingrédient libre —</option>
                  {ingredientsRef.map((ing) => (
                    <option key={ing.id} value={ing.id}>
                      {ing.name}
                    </option>
                  ))}
                </select>
                <Input
                  placeholder="Nom (libre ou référencé)"
                  disabled={disabled}
                  {...form.register(`ingredients.${index}.name`)}
                  className="h-11"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Quantité"
                  disabled={disabled}
                  {...form.register(`ingredients.${index}.quantity`, {
                    valueAsNumber: true,
                    setValueAs: (v) => {
                      if (v === "" || v === null || v === undefined) return null;
                      const n = Number(v);
                      return Number.isFinite(n) ? n : null;
                    },
                  })}
                  className="h-11"
                />
                <select
                  aria-label="Unité"
                  disabled={disabled}
                  {...form.register(`ingredients.${index}.unit`, {
                    setValueAs: (v) => (v === "" ? null : v),
                  })}
                  className="h-11 rounded-md border bg-background px-3 text-sm"
                >
                  <option value="">—</option>
                  {UNIT_VALUES.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
                <Input
                  placeholder="Description (optionnel)"
                  disabled={disabled}
                  {...form.register(`ingredients.${index}.description`)}
                  className="h-11"
                />
              </div>
            </div>

            <div className="flex items-center gap-1 sm:flex-col">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-11 w-11"
                disabled={disabled || index === 0}
                onClick={() => array.move(index, index - 1)}
                aria-label="Monter"
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-11 w-11"
                disabled={disabled || index === array.fields.length - 1}
                onClick={() => array.move(index, index + 1)}
                aria-label="Descendre"
              >
                <ArrowDown className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-11 w-11 text-destructive"
                disabled={disabled}
                onClick={() => array.remove(index)}
                aria-label="Supprimer la ligne"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        );
      })}

      <Button
        type="button"
        variant="outline"
        className="h-11"
        disabled={disabled}
        onClick={() =>
          array.append({
            name: "",
            description: "",
            ingredientId: null,
            quantity: null,
            unit: null,
          })
        }
      >
        <Plus className="mr-2 h-4 w-4" />
        Ajouter un ingrédient
      </Button>
    </div>
  );
}