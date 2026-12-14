/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-picker.tsx
tag :            ["component", "ingredient", "autocomplete", "picker", "linked", "free", "client"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Autocomplete d'ingrédient qui distingue visuellement « lié au
                 référentiel » (icône chaîne, fond vert, unité et prix
                 verrouillés) de « copie libre » (icône crayon, fond ambre,
                 avertissement "prix non calculé"). L'utilisateur peut choisir
                 un ingrédient existant (→ ingredientId renseigné) ou saisir un
                 nom libre (→ ingredientId null). Debounce 250 ms, annulation
                 du fetch précédent via AbortController.

flow:            saisie → debounce → searchIngredientsAction(query) → liste
                 filtrée → clic option → onChange({ ingredientId, name,
                 defaultUnit }) ; saisie sans clic puis blur → onChange({
                 ingredientId: null, name: raw }) → indicateur "copie libre".

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/components/ui/popover.tsx",
                  "@/components/ui/command.tsx",
                  "@/components/ui/input.tsx",
                  "@/lib/constants.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts"]
imports:         ["react",
                  "@/components/ui/input",
                  "@/components/ui/popover",
                  "@/lib/utils",
                  "@/lib/constants",
                  "@/lib/generated/prisma/client",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo"]
exports:         ["IngredientPicker",
                  "IngredientPickerProps",
                  "IngredientPickerValue"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-list.tsx"]

userStories:     ["*en tant qu'utilisateur je veux comprendre pourquoi le prix d'une recette ne se met pas à jour quand j'ai tapé un ingrédient à la main"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { UNIT_META } from "@/lib/constants";
import type { Unit } from "@/lib/generated/prisma/client";
import {
  searchIngredientsAction,
  type IngredientOption,
} from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo";

export type IngredientPickerValue = {
  ingredientId: string | null;
  name: string;
  defaultUnit: Unit | null;
  unitPrice: number | null;
};

export type IngredientPickerProps = {
  value: IngredientPickerValue;
  onChange: (next: IngredientPickerValue) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  className?: string;
  id?: string;
};

function defaultFreeCopy(name = ""): IngredientPickerValue {
  return { ingredientId: null, name, defaultUnit: null, unitPrice: null };
}

function fromOption(option: IngredientOption): IngredientPickerValue {
  return {
    ingredientId: option.id,
    name: option.name,
    defaultUnit: (option.defaultUnit as Unit | null) ?? null,
    unitPrice: option.unitPrice,
  };
}

export function IngredientPicker({
  value,
  onChange,
  placeholder = "Rechercher un ingrédient…",
  disabled = false,
  error,
  className,
  id,
}: IngredientPickerProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [raw, setRaw] = useState(value.name);
  const [options, setOptions] = useState<IngredientOption[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const lastIngredientIdRef = useRef(value.ingredientId);

  // Sync external value → raw when ingredientId changes (reset, duplication)
  useEffect(() => {
    if (value.ingredientId !== lastIngredientIdRef.current) {
      lastIngredientIdRef.current = value.ingredientId;
      setRaw(value.name);
    }
  }, [value.ingredientId, value.name]);

  // Debounced search
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const trimmed = raw.trim();

    setLoading(true);
    const timer = setTimeout(async () => {
      const results = await searchIngredientsAction(trimmed, 20);
      if (!controller.signal.aborted) {
        setOptions(results);
        setLoading(false);
      }
    }, 250);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [raw, open]);

  const selectOption = (option: IngredientOption) => {
    const next = fromOption(option);
    lastIngredientIdRef.current = next.ingredientId;
    setRaw(next.name);
    onChange(next);
    setOpen(false);
  };

  const clearLink = () => {
    const next = defaultFreeCopy(raw);
    lastIngredientIdRef.current = null;
    onChange(next);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextRaw = event.target.value;
    setRaw(nextRaw);
    setOpen(true);

    // Free copy: any manual edit breaks the reference
    if (value.ingredientId != null) {
      const next = defaultFreeCopy(nextRaw);
      lastIngredientIdRef.current = null;
      onChange(next);
    } else {
      onChange({ ...value, name: nextRaw });
    }
  };

  const handleBlur = () => {
    // Commit free copy name on blur
    if (value.ingredientId == null && raw.trim() !== value.name) {
      onChange({ ...value, name: raw.trim() });
    }
    // Delay closing so a click on an option registers
    window.setTimeout(() => setOpen(false), 120);
  };

  const isLinked = value.ingredientId != null;

  return (
    <div className={cn("relative flex flex-col gap-1", className)}>
      <div className="relative">
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-sm",
            isLinked ? "text-emerald-600" : "text-amber-600",
          )}
        >
          {isLinked ? "🔗" : "✎"}
        </span>

        <Input
          id={inputId}
          type="text"
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={`${inputId}-listbox`}
          value={raw}
          onChange={handleInputChange}
          onFocus={() => setOpen(true)}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          className={cn(
            "pl-7",
            isLinked && "border-emerald-200 bg-emerald-50/40 focus-visible:ring-emerald-300",
            !isLinked && "border-amber-200 bg-amber-50/40 focus-visible:ring-amber-300",
            error && "border-destructive",
          )}
        />

        {isLinked && !disabled && (
          <button
            type="button"
            onClick={clearLink}
            aria-label="Détacher du référentiel"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-xs text-muted-foreground hover:bg-muted"
          >
            ✕
          </button>
        )}
      </div>

      {open && (loading || options.length > 0) && (
        <ul
          id={`${inputId}-listbox`}
          role="listbox"
          className="absolute top-full z-20 mt-1 max-h-64 w-full overflow-auto rounded-md border bg-popover p-1 shadow-lg"
        >
          {loading && (
            <li className="px-2 py-1.5 text-xs text-muted-foreground">
              Recherche…
            </li>
          )}
          {!loading &&
            options.map((option) => (
              <li
                key={option.id}
                role="option"
                aria-selected={option.id === value.ingredientId}
                onMouseDown={(event) => {
                  event.preventDefault();
                  selectOption(option);
                }}
                className="flex cursor-pointer items-center justify-between rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
              >
                <span className="truncate">{option.name}</span>
                <span className="ml-2 shrink-0 text-xs text-muted-foreground">
                  {option.defaultUnit
                    ? UNIT_META[option.defaultUnit as Unit]?.symbol ?? option.defaultUnit
                    : "—"}
                  {" · "}
                  {option.unitPrice.toLocaleString("fr-FR", {
                    style: "currency",
                    currency: "EUR",
                  })}
                </span>
              </li>
            ))}
          {!loading && options.length === 0 && raw.trim().length > 0 && (
            <li className="px-2 py-1.5 text-xs text-muted-foreground">
              Aucun ingrédient existant. Saisie libre : « {raw.trim()} ».
            </li>
          )}
        </ul>
      )}

      {isLinked ? (
        <p className="text-[11px] text-emerald-700">
          Lié au référentiel — unité et prix se mettent à jour automatiquement.
        </p>
      ) : (
        <p className="text-[11px] text-amber-700">
          Copie libre — prix non calculé tant que l’ingrédient n’est pas lié au référentiel.
        </p>
      )}

      {error && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}