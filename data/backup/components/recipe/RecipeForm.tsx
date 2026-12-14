/*
path :           components/recipe/RecipeForm.tsx
tag :            ["recipe", "component", "form", "crud"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Formulaire client de création / édition d'une recette.
                 Gère les champs texte, les étapes et les lignes d'ingrédients.
                 "use client" requis : état local + Server Action.
flow:            RecipeForm({ mode, initial }) → onSubmit →
                 createRecipe | updateRecipe → toast.
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/app/actions/recipe/createRecipe.ts",
                  "@/app/actions/recipe/updateRecipe.ts",
                  "@/lib/validations/recipe"]
imports:         ["react", "@/components/ui/button", "@/components/ui/input",
                  "@/components/ui/textarea",
                  "@/lib/validations/recipe",
                  "@/app/actions/recipe/createRecipe",
                  "@/app/actions/recipe/updateRecipe", "sonner"]
exports:         ["RecipeForm", "RecipeFormProps"]
useBy:           ["@/app/(app)/business/reciepe/new/page.tsx",
                  "@/app/(app)/business/reciepe/[id]/edit/page.tsx"]

userStories:     ["*en tant que je veux créer ou éditer une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type {
  RecipeContentInput,
  IngredientLineLike,
} from "@/lib/validations/recipe";
import { createRecipe } from "@/app/actions/recipe/createRecipe";
import { updateRecipe } from "@/app/actions/recipe/updateRecipe";
import { toast } from "sonner";

export type RecipeFormProps =
  | { mode: "create"; initial?: undefined }
  | { mode: "edit"; initial: { id: string; content: RecipeContentInput } };

const EMPTY_INGREDIENT = {
  name: "",
  category: "OTHER" as const,
  quantity: 0,
  unit: "G" as const,
  note: null,
};

const EMPTY_CONTENT: RecipeContentInput = {
  title: "",
  description: null,
  steps: [],
  prepTimeMinutes: 0,
  cookTimeMinutes: 0,
  servings: 1,
  ingredients: [],
};

export function RecipeForm(props: RecipeFormProps) {
  const initial = props.mode === "edit" ? props.initial.content : EMPTY_CONTENT;
  const [title, setTitle] = React.useState(initial.title);
  const [description, setDescription] = React.useState(initial.description ?? "");
  const [prepTime, setPrepTime] = React.useState(initial.prepTimeMinutes);
  const [cookTime, setCookTime] = React.useState(initial.cookTimeMinutes);
  const [servings, setServings] = React.useState(initial.servings);
  const [steps, setSteps] = React.useState<string[]>(initial.steps);
  const [ingredients, setIngredients] = React.useState<IngredientLineLike[]>(
    initial.ingredients,
  );
  const [pending, startTransition] = React.useTransition();

  const addStep = () => setSteps((prev) => [...prev, ""]);
  const updateStep = (i: number, v: string) =>
    setSteps((prev) => prev.map((s, idx) => (idx === i ? v : s)));
  const removeStep = (i: number) =>
    setSteps((prev) => prev.filter((_, idx) => idx !== i));

  const addIngredient = () =>
    setIngredients((prev) => [...prev, { ...EMPTY_INGREDIENT }]);
  const updateIngredient = (
    i: number,
    patch: Partial<IngredientLineLike>,
  ) =>
    setIngredients((prev) =>
      prev.map((ing, idx) => (idx === i ? { ...ing, ...patch } : ing)),
    );
  const removeIngredient = (i: number) =>
    setIngredients((prev) => prev.filter((_, idx) => idx !== i));

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    startTransition(async () => {
      const content: RecipeContentInput = {
        title: title.trim(),
        description: description.trim() ? description.trim() : null,
        steps: steps.map((s) => s.trim()).filter(Boolean),
        prepTimeMinutes: Number(prepTime) || 0,
        cookTimeMinutes: Number(cookTime) || 0,
        servings: Number(servings) || 1,
        ingredients,
      };

      const payload = { saveReciepes: content };
      const result =
        props.mode === "create"
          ? await createRecipe(payload)
          : await updateRecipe({ id: props.initial.id, ...payload });

      if (result.ok) toast.success("Recette enregistrée");
      else toast.error(result.error);
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Identité */}
      <fieldset className="flex flex-col gap-3 rounded-lg border border-border/60 p-4">
        <legend className="px-1 text-sm font-semibold">Identité</legend>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Titre de la recette"
          aria-label="Titre"
          required
        />
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description (optionnel)"
          aria-label="Description"
          rows={3}
        />
      </fieldset>

      {/* Méta */}
      <fieldset className="grid grid-cols-1 gap-3 rounded-lg border border-border/60 p-4 sm:grid-cols-3">
        <legend className="px-1 text-sm font-semibold">Métadonnées</legend>
        <label className="flex flex-col gap-1 text-xs">
          Préparation (min)
          <Input
            type="number"
            min={0}
            value={prepTime}
            onChange={(e) => setPrepTime(Number(e.target.value))}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs">
          Cuisson (min)
          <Input
            type="number"
            min={0}
            value={cookTime}
            onChange={(e) => setCookTime(Number(e.target.value))}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs">
          Portions
          <Input
            type="number"
            min={1}
            value={servings}
            onChange={(e) => setServings(Number(e.target.value))}
          />
        </label>
      </fieldset>

      {/* Étapes */}
      <fieldset className="flex flex-col gap-2 rounded-lg border border-border/60 p-4">
        <legend className="px-1 text-sm font-semibold">Étapes</legend>
        {steps.length === 0 ? (
          <p className="text-xs text-muted-foreground">Aucune étape.</p>
        ) : (
          steps.map((step, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="mt-2 w-6 shrink-0 text-xs tabular-nums text-muted-foreground">
                {i + 1}.
              </span>
              <Textarea
                value={step}
                onChange={(e) => updateStep(i, e.target.value)}
                rows={2}
                aria-label={`Étape ${i + 1}`}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeStep(i)}
              >
                ✕
              </Button>
            </div>
          ))
        )}
        <Button type="button" variant="outline" size="sm" onClick={addStep}>
          Ajouter une étape
        </Button>
      </fieldset>

      {/* Ingrédients */}
      <fieldset className="flex flex-col gap-2 rounded-lg border border-border/60 p-4">
        <legend className="px-1 text-sm font-semibold">Ingrédients</legend>
        {ingredients.length === 0 ? (
          <p className="text-xs text-muted-foreground">Aucun ingrédient.</p>
        ) : (
          ingredients.map((ing, i) => (
            <div
              key={i}
              className="grid grid-cols-2 gap-2 rounded-md border border-border/40 p-2 sm:grid-cols-5"
            >
              <Input
                value={ing.name}
                onChange={(e) => updateIngredient(i, { name: e.target.value })}
                placeholder="Nom"
                aria-label={`Nom ingrédient ${i + 1}`}
              />
              <Input
                type="number"
                value={ing.quantity}
                onChange={(e) =>
                  updateIngredient(i, { quantity: Number(e.target.value) })
                }
                placeholder="Qté"
                aria-label={`Quantité ingrédient ${i + 1}`}
              />
              <Input
                value={ing.unit}
                onChange={(e) =>
                  updateIngredient(i, {
                    unit: e.target.value as IngredientLineLike["unit"],
                  })
                }
                placeholder="Unité"
                aria-label={`Unité ingrédient ${i + 1}`}
              />
              <Input
                value={ing.category}
                onChange={(e) =>
                  updateIngredient(i, {
                    category: e.target.value as IngredientLineLike["category"],
                  })
                }
                placeholder="Catégorie"
                aria-label={`Catégorie ingrédient ${i + 1}`}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeIngredient(i)}
              >
                ✕
              </Button>
            </div>
          ))
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addIngredient}
        >
          Ajouter un ingrédient
        </Button>
      </fieldset>

      <Button type="submit" disabled={pending}>
        {pending ? "Enregistrement…" : "Enregistrer la recette"}
      </Button>
    </form>
  );
}