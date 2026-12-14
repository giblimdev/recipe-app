/*
path :           lib/utils/units.ts
tag :            ["units", "conversion", "format", "helper", "quantity", "client-safe"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Conversions entre unités de même dimension (masse, volume,
                 pièce) et formatage lisible des quantités pour l'affichage
                 FR. CLIENT-SAFE : aucun import Prisma runtime — les Unit
                 sont des string literals ("G", "KG"…). Utilise UNIT_META et
                 UNITS_BY_DIMENSION de @/lib/constants. Fonctions pures,
                 testables, sans effet de bord.

flow:            convert(quantity, from, to) → vérifie même dimension →
                 quantity × (factor_from / factor_to) → arrondi 3 décimales.
                 pickBestUnit → choisit l'unité la plus lisible.
                 formatQuantity → chaîne FR avec virgule et symbole.

ecosystem:       Recipe = [
                   "@/lib/utils/units.ts",
                   "@/lib/constants.ts",
                   "@/lib/validations/recipe.ts",
                   "@/types/recipe/index.ts",
                 ]
relatedFiles:    ["@/lib/constants.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/quantity-input.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/unit-badge.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/cost.service.ts"]
imports:         ["@/lib/generated/prisma/client",
                  "@/lib/constants"]
exports:         ["areSameDimension", "convert", "pickBestUnit", "formatQuantity"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/quantity-input.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/unit-badge.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-cost-summary.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/cost.service.ts"]

userStories:     ["*en tant qu'utilisateur je veux voir des quantités lisibles (1,5 kg plutôt que 1500 g) et des conversions cohérentes"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import type { Unit } from "@/lib/generated/prisma/client";
import { UNIT_META } from "@/lib/constants";

/**
 * Vérifie que deux unités appartiennent à la même dimension
 * (masse, volume, pièce) — condition nécessaire pour convertir.
 */
export function areSameDimension(a: Unit, b: Unit): boolean {
  return UNIT_META[a].dimension === UNIT_META[b].dimension;
}

/**
 * Convertit une quantité d'une unité vers une autre, même dimension.
 * Lève une erreur explicite sinon — pas de conversion silencieuse
 * g ↔ ml qui fausserait le calcul de coût.
 */
export function convert(quantity: number, from: Unit, to: Unit): number {
  if (!Number.isFinite(quantity)) {
    throw new TypeError("quantity doit être un nombre fini");
  }

  const fromMeta = UNIT_META[from];
  const toMeta = UNIT_META[to];

  if (fromMeta.dimension !== toMeta.dimension) {
    throw new Error(
      `Conversion impossible : ${fromMeta.dimension} → ${toMeta.dimension} (${from} → ${to})`,
    );
  }

  const inBase = quantity * fromMeta.factor;
  const result = inBase / toMeta.factor;

  return Math.round(result * 1000) / 1000;
}

/**
 * Choisit l'unité la plus lisible dans la même dimension.
 * - cuillères et pincée : jamais auto-converties (l'utilisateur les a choisies)
 * - masse   : ≥ 1000 g → kg, sinon g
 * - volume  : ≥ 1000 ml → L, ≥ 10 ml → cl, sinon ml
 * - pièce   : toujours PIECE
 */
export function pickBestUnit(quantity: number, from: Unit): Unit {
  if (
    from === "CUILLERE_A_CAFE" ||
    from === "CUILLERE_A_SOUPE" ||
    from === "PINCEE"
  ) {
    return from;
  }

  const meta = UNIT_META[from];
  if (meta.dimension === "piece") return "PIECE";

  const inBase = Math.abs(quantity * meta.factor);

  if (meta.dimension === "mass") {
    return inBase >= 1000 ? "KG" : "G";
  }

  if (meta.dimension === "volume") {
    if (inBase >= 1000) return "L";
    if (inBase >= 10) return "CL";
    return "ML";
  }

  return from;
}

/**
 * Formate une quantité pour l'affichage FR :
 * - virgule décimale
 * - max 2 décimales, zéros inutiles supprimés
 * - symbole de l'unité
 * - "—" si la quantité n'est pas un nombre fini
 */
export function formatQuantity(quantity: number, unit: Unit): string {
  const symbol = UNIT_META[unit].symbol;

  if (!Number.isFinite(quantity)) {
    return `— ${symbol}`;
  }

  const rounded = Math.round(quantity * 100) / 100;

  const formatted = rounded
    .toLocaleString("fr-FR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })
    .replace(/\u202F/g, " ");

  return `${formatted} ${symbol}`;
}