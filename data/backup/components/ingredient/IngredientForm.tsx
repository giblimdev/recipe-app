/*
path :           components/ingredient/IngredientForm.tsx
tag :            ["ingredient", "component", "form", "crud"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Formulaire client de création / édition d'un Ingredient.
                 Gère une liste dynamique de lignes (saveIngredients).
                 "use client" requis : état local + Server Action.
flow:            IngredientForm({ mode, initial }) → useFieldArray-like →
                 onSubmit → createIngredient | updateIngredient → toast.
ecosystem:       Ingredient = [ ...voir lib/validations/ingredient.ts... ]
relatedFiles:    ["@/app/actions/ingredient/createIngredient.ts",
                  "@/app/actions/ingredient/updateIngredient.ts",
                  "@/lib/validations/ingredient"]
imports:         ["react", "@/components/ui/button", "@/components/ui/input",
                  "@/lib/validations/ingredient",
                  "@/app/actions/ingredient/createIngredient",
                  "@/app/actions/ingredient/updateIngredient", "sonner"]
exports:         ["IngredientForm", "IngredientFormProps"]
useBy:           ["@/app/(app)/business/reciepe/ingredients/new/page.tsx",
                  "@/app/(app)/business/reciepe/ingredients/[id]/edit/page.tsx"]

userStories:     ["*en tant que je veux créer ou éditer un ingrédient"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { IngredientLineInput } from "@/lib/validations/ingredient";
import { createIngredient } from "@/app/actions/ingredient/createIngredient";
import { updateIngredient } from "@/app/actions/ingredient/updateIngredient";
import { toast } from "sonner";

export type IngredientFormProps =
  | { mode: "create"; initial?: undefined }
  | { mode: "edit"; initial: { id: string; lines: IngredientLineInput[] } };

const EMPTY_LINE: IngredientLineInput = {
  name: "",
  category: "OTHER",
  quantity: 0,
  unit: "G",
  note: null,
};

export function IngredientForm(props: IngredientFormProps) {
  const initialLines =
    props.mode === "edit" ? props.initial.lines : [EMPTY_LINE];
  const [lines, setLines] = React.useState<IngredientLineInput[]>(
    initialLines.length > 0 ? initialLines : [EMPTY_LINE],
  );
  const [pending, startTransition] = React.useTransition();

  const updateLine = (index: number, patch: Partial<IngredientLineInput>) => {
    setLines((prev) =>
      prev.map((line, i) => (i === index ? { ...line, ...patch } : line)),
    );
  };

  const addLine = () => setLines((prev) => [...prev, { ...EMPTY_LINE }]);
  const removeLine = (index: number) =>
    setLines((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    startTransition(async () => {
      const payload = { saveIngredients: lines };
      const result =
        props.mode === "create"
          ? await createIngredient(payload)
          : await updateIngredient({ id: props.initial.id, ...payload });

      if (result.ok) toast.success("Enregistré");
      else toast.error(result.error);
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {lines.map((line, index) => (
        <fieldset
          key={index}
          className="grid grid-cols-1 gap-2 rounded-lg border border-border/60 p-3 sm:grid-cols-2"
        >
          <Input
            value={line.name}
            onChange={(e) => updateLine(index, { name: e.target.value })}
            placeholder="Nom"
            aria-label={`Nom de la ligne ${index + 1}`}
            required
          />
          <Input
            type="number"
            value={line.quantity}
            onChange={(e) =>
              updateLine(index, { quantity: Number(e.target.value) })
            }
            placeholder="Quantité"
            aria-label={`Quantité de la ligne ${index + 1}`}
          />
          <Input
            value={line.unit}
            onChange={(e) =>
              updateLine(index, {
                unit: e.target.value as IngredientLineInput["unit"],
              })
            }
            placeholder="Unité"
            aria-label={`Unité de la ligne ${index + 1}`}
          />
          <Input
            value={line.category}
            onChange={(e) =>
              updateLine(index, {
                category: e.target.value as IngredientLineInput["category"],
              })
            }
            placeholder="Catégorie"
            aria-label={`Catégorie de la ligne ${index + 1}`}
          />
          <Input
            value={line.note ?? ""}
            onChange={(e) => updateLine(index, { note: e.target.value })}
            placeholder="Note (optionnel)"
            aria-label={`Note de la ligne ${index + 1}`}
            className="sm:col-span-2"
          />
          <div className="sm:col-span-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeLine(index)}
            >
              Retirer la ligne
            </Button>
          </div>
        </fieldset>
      ))}

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={addLine}>
          Ajouter une ligne
        </Button>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </form>
  );
}