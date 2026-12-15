/*
path :           utils/units/index.ts
tag :            ["core", "utils", "units", "conversion", "cost"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        true

role :           Enum/constantes d'unités (g, kg, ml, l, unit) + labels + helpers
                 isUnit() et convertToBase() pour la conversion de quantités entre
                 unités compatibles (masse g/kg et volume ml/l). Base du calcul
                 de coût (recipe cost, item-recipe cost).
                 Retourne null si conversion impossible (familles incompatibles).

flow :           convertToBase(qty, from, to) → number | null.
                 isUnit("kg") → true. UNIT_LABELS.kg → "kg".

ecosystem :      Socle = [
                   "@/lib/errors/action-error.ts",
                   "@/lib/errors/to-action-result.ts",
                   "@/lib/types/action-result.ts",
                   "@/lib/validations/common.ts",
                   "@/utils/slugify/index.ts",
                   "@/utils/units/index.ts",
                 ]
relatedFiles :   ["@/lib/validations/common.ts"]
imports :        []
exports :        ["UNIT_VALUES", "Unit", "UNIT_LABELS", "isUnit", "convertToBase"]
useBy :          ["@/lib/recipe/service.ts", "@/lib/item-recipe/service.ts"]

userStories :    ["*en tant que développeur je veux convertir les quantités entre unités compatibles",
                  "*en tant que développeur je veux préserver unités et quantités pour calculer le coût"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export const UNIT_VALUES = ["g", "kg", "ml", "l", "unit"] as const;

export type Unit = (typeof UNIT_VALUES)[number];

export const UNIT_LABELS: Record<Unit, string> = {
  g: "g",
  kg: "kg",
  ml: "ml",
  l: "L",
  unit: "unité",
};

const TO_GRAMS: Record<"g" | "kg", number> = {
  g: 1,
  kg: 1000,
};

const TO_ML: Record<"ml" | "l", number> = {
  ml: 1,
  l: 1000,
};

export function isUnit(value: string): value is Unit {
  return (UNIT_VALUES as readonly string[]).includes(value);
}

export function convertToBase(
  quantity: number,
  from: Unit,
  to: Unit,
): number | null {
  if (from === to) return quantity;

  const massFamily = from === "g" || from === "kg";
  const volumeFamily = from === "ml" || from === "l";
  const targetMass = to === "g" || to === "kg";
  const targetVolume = to === "ml" || to === "l";

  if (massFamily && targetMass) {
    return (quantity * TO_GRAMS[from as "g" | "kg"]) / TO_GRAMS[to as "g" | "kg"];
  }

  if (volumeFamily && targetVolume) {
    return (quantity * TO_ML[from as "ml" | "l"]) / TO_ML[to as "ml" | "l"];
  }

  // Familles incompatibles (masse vs volume vs unité)
  return null;
}