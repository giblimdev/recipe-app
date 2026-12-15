/*
path :           components/recipe/RecipeCostPanel.tsx
tag :            ["recipe", "cost", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Panneau de coût calculé depuis les ingrédients.
                 - Total = sum(quantity × ingredient.unitPrice) après
                   conversion d'unité vers ingredient.defaultUnit.
                 - Par portion = total / servings (si servings > 0).
                 - Par unité de rendement = total / yieldQuantity.
                 - Ingrédients libres (ingredientId null) → ligne "coût inconnu".
                 - Si aucun prix → message "Renseignez les prix des ingrédients".

                 Mapping d'unités hardcodé (cf. lib/recipe/service.ts).

userStories :    ["*en tant qu'utilisateur je veux voir le coût estimé de ma recette"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import type { RecipeRef, RecipeRow } from "@/lib/recipe/types";

export type RecipeCostPanelProps = {
  recipe: RecipeRow;
  ingredientsRef: RecipeRef[];
};

const UNIT_FACTORS: Record<string, { base: string; factor: number }> = {
  G: { base: "g", factor: 1 },
  KG: { base: "g", factor: 1000 },
  ML: { base: "ml", factor: 1 },
  CL: { base: "ml", factor: 10 },
  L: { base: "ml", factor: 1000 },
  PIECE: { base: "piece", factor: 1 },
  CUILLERE_A_CAFE: { base: "ml", factor: 5 },
  CUILLERE_A_SOUPE: { base: "ml", factor: 15 },
  PINCEE: { base: "g", factor: 0.35 },
};

function formatPrice(n: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(n);
}

export function RecipeCostPanel({
  recipe,
  ingredientsRef,
}: RecipeCostPanelProps) {
  const byId = new Map(ingredientsRef.map((i) => [i.id, i]));

  let total = 0;
  let hasCost = false;
  const unknownLines: string[] = [];
  const lineCosts: { name: string; cost: number | null }[] = [];

  for (const line of recipe.ingredients) {
    if (line.ingredientId === null || line.quantity === null) {
      unknownLines.push(line.name);
      lineCosts.push({ name: line.name, cost: null });
      continue;
    }
    const ref = byId.get(line.ingredientId);
    if (!ref || !ref.defaultUnit || !line.unit) {
      unknownLines.push(line.name);
      lineCosts.push({ name: line.name, cost: null });
      continue;
    }

    const from = UNIT_FACTORS[line.unit];
    const to = UNIT_FACTORS[ref.defaultUnit];
    if (!from || !to || from.base !== to.base) {
      unknownLines.push(line.name);
      lineCosts.push({ name: line.name, cost: null });
      continue;
    }

    const qtyInDefault = (Number(line.quantity) * from.factor) / to.factor;
    const cost = qtyInDefault * Number(ref.unitPrice);
    total += cost;
    hasCost = true;
    lineCosts.push({ name: line.name, cost });
  }

  const perServing =
    hasCost && recipe.servings && recipe.servings > 0
      ? total / recipe.servings
      : null;
  const perYieldUnit =
    hasCost && recipe.yieldQuantity !== null && Number(recipe.yieldQuantity) > 0
      ? total / Number(recipe.yieldQuantity)
      : null;

  if (!hasCost) {
    return (
      <section id="cout" className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Coût estimé
        </h2>
        <p className="text-sm italic text-muted-foreground">
          Renseignez les prix des ingrédients pour calculer le coût.
        </p>
      </section>
    );
  }

  return (
    <section id="cout" className="rounded-lg border p-4">
      <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
        Coût estimé
      </h2>
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <dt className="text-xs uppercase text-muted-foreground">Total</dt>
          <dd className="mt-1 text-sm font-medium">{formatPrice(total)}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase text-muted-foreground">
            Par portion
          </dt>
          <dd className="mt-1 text-sm">
            {perServing !== null ? (
              formatPrice(perServing)
            ) : (
              <span className="italic text-muted-foreground">
                Renseignez les portions
              </span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase text-muted-foreground">
            Par unité de rendement
          </dt>
          <dd className="mt-1 text-sm">
            {perYieldUnit !== null ? (
              formatPrice(perYieldUnit)
            ) : (
              <span className="italic text-muted-foreground">
                Renseignez le rendement
              </span>
            )}
          </dd>
        </div>
      </dl>

      {unknownLines.length > 0 && (
        <p className="mt-3 text-xs text-muted-foreground">
          Coût inconnu pour : {unknownLines.join(", ")}.
        </p>
      )}
    </section>
  );
}