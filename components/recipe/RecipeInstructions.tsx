/*
path :           components/recipe/RecipeInstructions.tsx
tag :            ["recipe", "form", "instructions", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Section éditable des étapes du RecipeForm. Utilise
                 useFieldArray. Chaque ligne : instruction + durationMin
                 (optionnel) + actions ↑ ↓ Supprimer. + bouton "Ajouter une étape".

userStories :    ["*en tant qu'utilisateur je veux composer les étapes d'une recette",
                  "*en tant qu'utilisateur je veux réordonner les étapes"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import type { CreateRecipeFormValues } from "@/lib/recipe/schemas";

export type RecipeInstructionsProps = {
  form: UseFormReturn<CreateRecipeFormValues>;
  disabled?: boolean;
};

export function RecipeInstructions({
  form,
  disabled,
}: RecipeInstructionsProps) {
  const array = useFieldArray({ control: form.control, name: "steps" });

  return (
    <div className="flex flex-col gap-3">
      {array.fields.length === 0 && (
        <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
          Aucune étape. Cliquez sur « Ajouter une étape » ci-dessous.
        </p>
      )}

      {array.fields.map((field, index) => (
        <div
          key={field.id}
          className="flex flex-col gap-2 rounded-md border p-3 sm:flex-row sm:items-start"
        >
          <div className="flex-1 flex flex-col gap-2">
            <Textarea
              placeholder={`Instruction ${index + 1}`}
              rows={2}
              disabled={disabled}
              {...form.register(`steps.${index}.instruction`)}
            />
            <Input
              type="number"
              min="0"
              step="1"
              placeholder="Durée (min, optionnel)"
              disabled={disabled}
              {...form.register(`steps.${index}.durationMin`, {
                valueAsNumber: true,
                setValueAs: (v) => {
                  if (v === "" || v === null || v === undefined) return null;
                  const n = Number(v);
                  return Number.isFinite(n) ? n : null;
                },
              })}
              className="h-11 sm:max-w-[200px]"
            />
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
              aria-label="Supprimer l'étape"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        className="h-11"
        disabled={disabled}
        onClick={() =>
          array.append({
            instruction: "",
            durationMin: null,
          })
        }
      >
        <Plus className="mr-2 h-4 w-4" />
        Ajouter une étape
      </Button>
    </div>
  );
}