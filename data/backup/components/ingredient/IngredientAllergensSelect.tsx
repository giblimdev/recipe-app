/*
path :           components/ingredient/IngredientAllergensSelect.tsx
tag :            ["ingredient", "form", "multi-select", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Multi-select d'allergènes (checkboxes dans une zone
                 scrollable). Utilisé dans IngredientForm. Composant contrôlé :
                 `value` = string[] d'ids, `onChange` met à jour.

flow :           props allergens + value + onChange → grid de checkboxes.

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/lib/ingredient/types.ts"]
imports :        ["@/lib/ingredient/types"]
exports :        ["IngredientAllergensSelect"]
useBy :          ["@/components/ingredient/IngredientForm.tsx"]

userStories :    ["*en tant qu'utilisateur je veux sélectionner plusieurs allergènes"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import type { IngredientRef } from "@/lib/ingredient/types";

export type IngredientAllergensSelectProps = {
  allergens: IngredientRef[];
  value: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
};

export function IngredientAllergensSelect({
  allergens,
  value,
  onChange,
  disabled,
}: IngredientAllergensSelectProps) {
  const toggle = (id: string) => {
    onChange(
      value.includes(id) ? value.filter((v) => v !== id) : [...value, id],
    );
  };

  if (allergens.length === 0) {
    return (
      <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
        Aucun allergène dans le référentiel. Ajoutez-en depuis{" "}
        <code>/superadmin/allergens</code>.
      </p>
    );
  }

  return (
    <div
      role="group"
      aria-label="Allergènes"
      className="max-h-56 overflow-y-auto rounded-md border p-2"
    >
      <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
        {allergens.map((a) => {
          const checked = value.includes(a.id);
          return (
            <li key={a.id}>
              <label
                className={`flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-sm ${
                  disabled ? "cursor-not-allowed opacity-60" : "hover:bg-muted"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(a.id)}
                  disabled={disabled}
                  className="h-4 w-4"
                />
                <span className="truncate">{a.name}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}