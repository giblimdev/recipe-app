/*
path :           components/ingredient/IngredientCategorySelect.tsx
tag :            ["ingredient", "form", "multi-select", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Multi-select de catégories (checkboxes). Accepte un `id`
                 pour être ciblé par le `<label htmlFor={...}>` du FormField.

flow :           props categories + value + onChange + id → grid de checkboxes.

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/lib/ingredient/types.ts"]
imports :        ["@/lib/ingredient/types"]
exports :        ["IngredientCategorySelect"]
useBy :          ["@/components/ingredient/IngredientForm.tsx"]

userStories :    ["*en tant qu'utilisateur je veux classer un ingrédient"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import type { IngredientRef } from "@/lib/ingredient/types";

export type IngredientCategorySelectProps = {
  categories: IngredientRef[];
  value: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
  id?: string;
};

export function IngredientCategorySelect({
  categories,
  value,
  onChange,
  disabled,
  id,
}: IngredientCategorySelectProps) {
  const toggle = (catId: string) => {
    onChange(
      value.includes(catId)
        ? value.filter((v) => v !== catId)
        : [...value, catId],
    );
  };

  if (categories.length === 0) {
    return (
      <p
        id={id}
        className="rounded-md border border-dashed p-3 text-xs text-muted-foreground"
      >
        Aucune catégorie dans le référentiel. Ajoutez-en depuis{" "}
        <code>/superadmin/ingredient-categories</code>.
      </p>
    );
  }

  return (
    <div
      id={id}
      role="group"
      aria-label="Catégories"
      className="max-h-56 overflow-y-auto rounded-md border p-2"
    >
      <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
        {categories.map((c) => {
          const checked = value.includes(c.id);
          return (
            <li key={c.id}>
              <label
                className={`flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-sm ${
                  disabled ? "cursor-not-allowed opacity-60" : "hover:bg-muted"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(c.id)}
                  disabled={disabled}
                  className="h-4 w-4"
                />
                <span className="truncate">{c.name}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}