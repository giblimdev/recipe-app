/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-cost-summary.tsx
tag :            ["component", "recipe", "cost", "summary", "server"]
projectId:       <UltimateBaseApp>
type:            component
generic:         true

role:            Détail du calcul du coût d'une recette. Reçoit un
                 CostBreakdown produit par cost.service et affiche ligne par
                 ligne : ingrédient, quantité, prix unitaire, sous-total.
                 Les lignes non résolues (copie libre, prix manquant,
                 conversion impossible) sont signalées par une icône ⚠ et un
                 texte en muted — la raison est affichée en title (accessibilité
                 clavier via focus). Transparence = confiance : l'utilisateur
                 sait exactement pourquoi un coût manque.

flow:            CostBreakdown → <table> responsive (mobile : liste de cards)
                 → footer total + costPerServing. Aucun hook.

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/lib/constants.ts",
                  "@/lib/utils/units.ts",
                  "@/types/recipe/index.ts"]
imports:         ["@/lib/utils", 
                  "@/lib/constants",
                  "@/lib/utils/units",
                  "@/types/recipe"]
exports:         ["RecipeCostSummary", "RecipeCostSummaryProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-detail.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx"]

userStories:     ["*en tant qu'utilisateur je veux comprendre pourquoi le coût par portion est de X €"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { cn } from "@/lib/utils";
import { formatQuantity } from "@/lib/utils/units";
import type { CostBreakdown } from "@/types/recipe";

export type RecipeCostSummaryProps = {
  breakdown: CostBreakdown;
  className?: string;
};

function formatCurrency(value: number | null, currency = "EUR"): string {
  if (value == null) return "—";
  return value.toLocaleString("fr-FR", { style: "currency", currency });
}

export function RecipeCostSummary({
  breakdown,
  className,
}: RecipeCostSummaryProps) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <caption className="sr-only">
            Détail du calcul du coût de la recette
          </caption>
          <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
            <tr>
              <th scope="col" className="px-3 py-2 text-left font-medium">
                Ingrédient
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                Quantité
              </th>
              <th
                scope="col"
                className="hidden px-3 py-2 text-right font-medium sm:table-cell"
              >
                Prix unit.
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                Sous-total
              </th>
            </tr>
          </thead>
          <tbody>
            {breakdown.lineItems.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-3 py-6 text-center text-muted-foreground"
                >
                  Aucun ingrédient à calculer.
                </td>
              </tr>
            )}
            {breakdown.lineItems.map((line, index) => {
              const quantityText =
                line.quantity != null && line.unit != null
                  ? formatQuantity(line.quantity, line.unit)
                  : line.quantity != null
                    ? String(line.quantity)
                    : "—";

              return (
                <tr
                  key={`${line.name}-${index}`}
                  className={cn(
                    "border-t",
                    !line.isResolved && "text-muted-foreground",
                  )}
                >
                  <td className="px-3 py-2">
                    <div className="flex flex-col">
                      <span className="font-medium">{line.name}</span>
                      {!line.isResolved && (
                        <span
                          className="text-[11px] text-amber-700"
                          title={line.reason ?? undefined}
                          tabIndex={0}
                        >
                          ⚠ {line.reason ?? "Non calculé"}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {quantityText}
                  </td>
                  <td className="hidden px-3 py-2 text-right tabular-nums sm:table-cell">
                    {line.unitPrice != null
                      ? formatCurrency(line.unitPrice, breakdown.currency)
                      : "—"}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {line.subtotal != null
                      ? formatCurrency(line.subtotal, breakdown.currency)
                      : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="border-t bg-muted/30 text-sm">
            <tr>
              <td colSpan={3} className="px-3 py-2 text-right font-medium">
                Total
              </td>
              <td className="px-3 py-2 text-right font-semibold tabular-nums">
                {formatCurrency(breakdown.totalCost, breakdown.currency)}
              </td>
            </tr>
            <tr>
              <td colSpan={3} className="px-3 py-2 text-right font-medium">
                Coût par portion
              </td>
              <td className="px-3 py-2 text-right font-semibold tabular-nums">
                {formatCurrency(breakdown.costPerServing, breakdown.currency)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {breakdown.missingPrices.length > 0 && (
        <p className="text-xs text-amber-700">
          {breakdown.unresolvedLines} ingrédient
          {breakdown.unresolvedLines > 1 ? "s" : ""} sans prix résolu :{" "}
          {breakdown.missingPrices.join(", ")}.
        </p>
      )}
    </div>
  );
}
