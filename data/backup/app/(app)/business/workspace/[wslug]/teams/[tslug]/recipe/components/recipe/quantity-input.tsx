/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/quantity-input.tsx
tag :            ["component", "recipe", "quantity", "unit", "conversion", "ux-critical", "client"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Composant critique pour la saisie des quantités de recette.
                 Accepte les nombres à virgule (1,5) ET à point (1.5), propose
                 l'unité par défaut de l'ingrédient, affiche la conversion en
                 unité de base (et en unité par défaut si différente), calcule
                 un aperçu de coût si unitPrice est fourni, et bloque les
                 quantités négatives ou nulles avec message d'erreur explicite.
                 Aucun onChange n'est émis pour un nombre syntaxiquement
                 invalide — la valeur du parent reste toujours exploitable.

flow:            saisie → parseQuantity(raw) → si valide onChange(number) +
                 recalcul conversions. useEffect (guard ref) pour auto-set de
                 l'unité par défaut quand l'ingrédient change et que l'unité
                 n'est pas encore choisie. Select filtré par dimension quand
                 defaultUnit est connu (évite kg → c. à s.).

ecosystem:       Recipe = [
                   (même tableau que image-upload.tsx)
                 ]
relatedFiles:    ["@/lib/constants.ts",
                  "@/lib/utils/units.ts",
                  "@/components/ui/input.tsx",
                  "@/components/ui/label.tsx",
                  "@/components/ui/select.tsx"]
imports:         ["react",
                  "@/components/ui/input",
                  "@/components/ui/label",
                  "@/components/ui/select",
                  "@/lib/utils",
                  "@/lib/constants",
                  "@/lib/utils/units",
                  "@/lib/generated/prisma/client"]
exports:         ["QuantityInput",
                  "QuantityInputProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-list.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx"]

userStories:     ["*en tant qu'utilisateur je veux saisir 1,5 kg et voir la conversion 1 500 g en dessous sans faire d'erreur"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Unit } from "@/lib/generated/prisma/client";
import { UNIT_META, UNITS_BY_DIMENSION } from "@/lib/constants";
import { areSameDimension, convert, formatQuantity } from "@/lib/utils/units";

export type QuantityInputProps = {
  value: number | null;
  onChange: (value: number | null) => void;
  unit: Unit | null;
  onUnitChange: (unit: Unit | null) => void;
  defaultUnit?: Unit | null;
  unitPrice?: number | null;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  label?: string;
  className?: string;
  id?: string;
};

type ParsedQuantity = {
  value: number | null;
  error: string | null;
};

function parseQuantity(raw: string): ParsedQuantity {
  const normalized = raw.trim().replace(",", ".");

  if (normalized === "") {
    return { value: null, error: null };
  }

  if (!/^-?\d*\.?\d*$/.test(normalized)) {
    return { value: null, error: "Veuillez entrer un nombre valide" };
  }

  const num = Number(normalized);
  if (!Number.isFinite(num)) {
    return { value: null, error: "Veuillez entrer un nombre valide" };
  }

  if (num < 0) {
    return { value: num, error: "La quantité ne peut pas être négative" };
  }

  if (num === 0) {
    return { value: num, error: "La quantité doit être supérieure à 0" };
  }

  return { value: num, error: null };
}

function baseUnitOf(unit: Unit): Unit {
  const dimension = UNIT_META[unit].dimension;
  if (dimension === "mass") return Unit.G;
  if (dimension === "volume") return Unit.ML;
  return Unit.PIECE;
}

export function QuantityInput({
  value,
  onChange,
  unit,
  onUnitChange,
  defaultUnit = null,
  unitPrice = null,
  required = false,
  disabled = false,
  error: externalError,
  label = "Quantité",
  className,
  id,
}: QuantityInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const [raw, setRaw] = useState<string>(
    value != null ? String(value).replace(".", ",") : "",
  );
  const [internalError, setInternalError] = useState<string | null>(null);
  const lastDefaultUnitRef = useRef<Unit | null>(defaultUnit);

  // Sync raw string when value changes externally (reset, duplication…)
  useEffect(() => {
    setRaw(value != null ? String(value).replace(".", ",") : "");
  }, [value]);

  // Auto-apply default unit when the ingredient changes and no unit chosen
  useEffect(() => {
    if (defaultUnit === lastDefaultUnitRef.current) return;
    lastDefaultUnitRef.current = defaultUnit;
    if (unit == null && defaultUnit != null) {
      onUnitChange(defaultUnit);
    }
  }, [defaultUnit, unit, onUnitChange]);

  const handleRawChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value;
    setRaw(next);
    const parsed = parseQuantity(next);
    setInternalError(parsed.error);
    if (parsed.error == null) {
      onChange(parsed.value);
    }
  };

  const handleBlur = () => {
    const parsed = parseQuantity(raw);
    if (parsed.value != null) {
      setRaw(String(parsed.value).replace(".", ","));
    }
  };

  const availableUnits: readonly Unit[] = defaultUnit
    ? UNITS_BY_DIMENSION[UNIT_META[defaultUnit].dimension]
    : (Object.values(Unit) as Unit[]);

  const displayError = externalError ?? internalError;

  // Conversion previews
  const numericValue = value != null && Number.isFinite(value) ? value : null;
  const baseUnit = unit ? baseUnitOf(unit) : null;
  const baseConversion =
    numericValue != null && unit != null && baseUnit != null && unit !== baseUnit
      ? formatQuantity(numericValue * UNIT_META[unit].factor, baseUnit)
      : null;

  const defaultUnitConversion =
    numericValue != null &&
    unit != null &&
    defaultUnit != null &&
    unit !== defaultUnit &&
    areSameDimension(unit, defaultUnit)
      ? formatQuantity(convert(numericValue, unit, defaultUnit), defaultUnit)
      : null;

  const costPreview =
    numericValue != null &&
    unit != null &&
    defaultUnit != null &&
    unitPrice != null &&
    unitPrice > 0 &&
    areSameDimension(unit, defaultUnit)
      ? Math.round(convert(numericValue, unit, defaultUnit) * unitPrice * 100) / 100
      : null;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={inputId} className="text-sm font-medium">
        {label}
        {required && <span className="ml-0.5 text-destructive">*</span>}
      </Label>

      <div className="flex gap-2">
        <Input
          id={inputId}
          type="text"
          inputMode="decimal"
          value={raw}
          onChange={handleRawChange}
          onBlur={handleBlur}
          placeholder="0"
          disabled={disabled}
          aria-invalid={displayError ? true : undefined}
          aria-describedby={displayError ? errorId : undefined}
          className={cn("flex-1", displayError && "border-destructive")}
        />

        <Select
          value={unit ?? ""}
          onValueChange={(next) => {
            onUnitChange(next === "" ? null : (next as Unit));
          }}
          disabled={disabled}
        >
          <SelectTrigger className="w-32 shrink-0" aria-label="Unité">
            <SelectValue placeholder="Unité" />
          </SelectTrigger>
          <SelectContent>
            {availableUnits.map((u) => (
              <SelectItem key={u} value={u}>
                {UNIT_META[u].symbol}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-0.5">
        {displayError ? (
          <p
            id={errorId}
            role="alert"
            className="text-xs font-medium text-destructive"
          >
            {displayError}
          </p>
        ) : (
          <>
            {baseConversion && (
              <p className="text-xs text-muted-foreground">
                = {baseConversion}
              </p>
            )}
            {defaultUnitConversion && (
              <p className="text-xs text-muted-foreground">
                soit {defaultUnitConversion} sur le référentiel
              </p>
            )}
            {costPreview != null && (
              <p className="text-xs font-medium text-foreground">
                ≈ {costPreview.toLocaleString("fr-FR", {
                  style: "currency",
                  currency: "EUR",
                })}
              </p>
            )}
            {!defaultUnitConversion && defaultUnit != null && unit == null && (
              <p className="text-xs text-muted-foreground">
                Unité suggérée : {UNIT_META[defaultUnit].label}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}