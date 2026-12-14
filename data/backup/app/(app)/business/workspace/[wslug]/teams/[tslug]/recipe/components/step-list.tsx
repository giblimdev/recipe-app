/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/step-list.tsx
tag :            ["component", "step", "list", "field-array", "dnd", "client"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Liste éditable d'étapes de recette. Chaque étape affiche son
                 numéro (index + 1), un Textarea pour l'instruction et un champ
                 durée (minutes, optionnel). Réordonnancement via HTML5 drag &
                 drop + boutons ↑/↓. Bloque l'ajout au-delà de 100 étapes.

flow:            useFieldArray(name="steps") → map → Textarea (register) +
                 duration input (register, type number) + delete + reorder.

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["react-hook-form",
                  "@/components/ui/button.tsx",
                  "@/components/ui/input.tsx",
                  "@/components/ui/textarea.tsx",
                  "@/lib/validations/recipe.ts"]
imports:         ["react", 
                  "react-hook-form",
                  "@/components/ui/button",
                  "@/components/ui/input",
                  "@/components/ui/textarea",
                  "@/lib/utils",
                  "@/lib/validations/recipe"]
exports:         ["StepList", "StepListProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx"]

userStories:     ["*en tant qu'utilisateur je veux écrire les étapes dans l'ordre et déplacer une étape si nécessaire"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import { useState } from "react";
import { useFieldArray, type Control, type FieldErrors } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { RecipeCreateInput } from "@/lib/validations/recipe";

export type StepListProps = {
  control: Control<RecipeCreateInput>;
  register: ReturnType<
    typeof import("react-hook-form").useForm<RecipeCreateInput>
  >["register"];
  errors?: FieldErrors<RecipeCreateInput>["steps"];
  disabled?: boolean;
  className?: string;
};

const MAX_STEPS = 100;

function emptyStep() {
  return { instruction: "", durationMin: null, displayOrder: 0 };
}

export function StepList({
  control,
  register,
  errors,
  disabled = false,
  className,
}: StepListProps) {
  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "steps",
  });
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const reorder = (from: number, to: number) => {
    if (to < 0 || to >= fields.length || from === to) return;
    move(from, to);
  };

  const onDrop = (target: number) => {
    if (dragIndex == null || dragIndex === target) {
      setDragIndex(null);
      setOverIndex(null);
      return;
    }
    reorder(dragIndex, target);
    setDragIndex(null);
    setOverIndex(null);
  };

  return (
    <section className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Étapes</h3>
        <span className="text-xs text-muted-foreground">
          {fields.length} / {MAX_STEPS}
        </span>
      </div>

      {fields.length === 0 && (
        <p className="rounded-md border border-dashed bg-muted/30 px-3 py-6 text-center text-sm text-muted-foreground">
          Aucune étape. Cliquez sur « Ajouter une étape ».
        </p>
      )}

      <ol className="flex flex-col gap-3">
        {fields.map((field, index) => {
          const rowError = Array.isArray(errors) ? errors[index] : undefined;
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
                overIndex === index &&
                  dragIndex !== null &&
                  "border-primary bg-primary/5",
                dragIndex === index && "opacity-60",
              )}
            >
              <div className="flex items-start gap-2">
                <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                  {index + 1}
                </span>
                <span
                  aria-hidden="true"
                  className="mt-2 cursor-grab select-none text-muted-foreground"
                  title="Glisser pour réordonner"
                >
                  ⠿
                </span>

                <div className="flex flex-1 flex-col gap-2">
                  <Textarea
                    {...register(`steps.${index}.instruction` as const)}
                    rows={3}
                    placeholder="Décrivez l’étape…"
                    disabled={disabled}
                    aria-invalid={rowError?.instruction ? true : undefined}
                    className={cn(
                      rowError?.instruction && "border-destructive",
                    )}
                  />
                  {rowError?.instruction?.message && (
                    <p role="alert" className="text-xs text-destructive">
                      {String(rowError.instruction.message)}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="text-xs text-muted-foreground">
                      Durée
                    </label>
                    <Input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1}
                      placeholder="min"
                      disabled={disabled}
                      aria-invalid={rowError?.durationMin ? true : undefined}
                      {...register(`steps.${index}.durationMin` as const, {
                        setValueAs: (value) => {
                          if (value === "" || value == null) return null;
                          const n = Number(value);
                          return Number.isFinite(n) ? n : null;
                        },
                      })}
                      className="w-20"
                    />
                    <span className="text-xs text-muted-foreground">min</span>
                  </div>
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
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Supprimer"
                    onClick={() => remove(index)}
                    disabled={disabled}
                  >
                    ✕
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || fields.length >= MAX_STEPS}
          onClick={() => append(emptyStep())}
        >
          + Ajouter une étape
        </Button>
      </div>
    </section>
  );
}
