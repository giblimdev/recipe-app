/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/cost.service.ts
tag :            ["service", "cost", "recipe", "pure", "testable", "badge"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Calcul du coût total et par portion d'une recette. Fonction
                 PURE, synchrone, sans accès Prisma ni réseau — elle reçoit un
                 RecipeWithRelations (via RecipeFull) et retourne un CostBreakdown
                 qui alimente recipe-card (badge coût/portion) et
                 recipe-cost-summary (transparence du calcul). Le prix unitaire
                 est interprété comme le prix d'UNE unité de defaultUnit de
                 l'ingrédient ; une conversion via units.ts est appliquée avant
                 multiplication. Les lignes non résolues (copie libre, prix
                 manquant, dimensions incompatibles) sont tracées et agrégées
                 dans missingPrices pour l'UI.

flow:            recipe → pour chaque ingredient → linked ? → si copie libre
                 alors unresolved "copie libre" ; sinon convert(quantity, unit,
                 defaultUnit) → subtotal = qtyInRef × unitPrice → accumulation.
                 costPerServing = total / servings si servings > 0. Arrondi à 2
                 décimales à chaque étape (subtotal) et une fois sur le total.

ecosystem:       Recipe = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/allergen.service.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/cost.service.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/slug.service.ts",
                   "@/lib/constants.ts",
                   "@/lib/utils/units.ts",
                   "@/lib/validations/recipe.ts",
                   "@/types/recipe/index.ts",
                 ]
relatedFiles:    ["@/lib/constants.ts",
                  "@/lib/utils/units.ts",
                  "@/types/recipe/index.ts"]
imports:         ["@/lib/constants",
                  "@/lib/utils/units",
                  "@/types/recipe"]
exports:         ["computeCost"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-card.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-cost-summary.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir un coût par portion fiable et comprendre précisément son calcul"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { UNIT_META } from "@/lib/constants";
import { areSameDimension, convert } from "@/lib/utils/units";
import type { CostBreakdown, CostLineItem, RecipeWithRelations } from "@/types/recipe";

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function computeCost(recipe: RecipeWithRelations): CostBreakdown {
  const lineItems: CostLineItem[] = [];
  const missingPrices: string[] = [];
  let total = 0;
  let unresolved = 0;

  for (const ri of recipe.ingredients) {
    const linked = ri.ingredient;
    const qty = ri.quantity != null ? Number(ri.quantity) : null;
    const unit = ri.unit;

    if (!linked) {
      lineItems.push({
        name: ri.name,
        quantity: qty,
        unit,
        unitPrice: null,
        subtotal: null,
        isResolved: false,
        reason: "Ingrédient non lié au référentiel",
      });
      missingPrices.push(ri.name);
      unresolved += 1;
      continue;
    }

    const price = linked.unitPrice != null ? Number(linked.unitPrice) : null;
    const refUnit = linked.defaultUnit;

    if (qty == null) {
      lineItems.push({
        name: ri.name,
        quantity: null,
        unit,
        unitPrice: price,
        subtotal: null,
        isResolved: false,
        reason: "Quantité manquante",
      });
      missingPrices.push(ri.name);
      unresolved += 1;
      continue;
    }

    if (price == null) {
      lineItems.push({
        name: ri.name,
        quantity: qty,
        unit,
        unitPrice: null,
        subtotal: null,
        isResolved: false,
        reason: "Prix unitaire manquant",
      });
      missingPrices.push(ri.name);
      unresolved += 1;
      continue;
    }

    if (!unit || !refUnit) {
      lineItems.push({
        name: ri.name,
        quantity: qty,
        unit,
        unitPrice: price,
        subtotal: null,
        isResolved: false,
        reason: !unit ? "Unité absente sur la recette" : "Unité de référence absente sur l'ingrédient",
      });
      missingPrices.push(ri.name);
      unresolved += 1;
      continue;
    }

    if (!areSameDimension(unit, refUnit)) {
      const fromDim = UNIT_META[unit].dimension;
      const toDim = UNIT_META[refUnit].dimension;
      lineItems.push({
        name: ri.name,
        quantity: qty,
        unit,
        unitPrice: price,
        subtotal: null,
        isResolved: false,
        reason: `Conversion ${fromDim} → ${toDim} impossible`,
      });
      missingPrices.push(ri.name);
      unresolved += 1;
      continue;
    }

    const qtyInRef = convert(qty, unit, refUnit);
    const subtotal = round2(qtyInRef * price);
    total += subtotal;

    lineItems.push({
      name: ri.name,
      quantity: qty,
      unit,
      unitPrice: price,
      subtotal,
      isResolved: true,
      reason: null,
    });
  }

  const totalCost = round2(total);
  const servings = recipe.servings;
  const costPerServing =
    servings != null && servings > 0 ? round2(totalCost / servings) : null;

  return {
    totalCost,
    costPerServing,
    servings,
    currency: "EUR",
    lineItems,
    missingPrices,
    unresolvedLines: unresolved,
  };
}