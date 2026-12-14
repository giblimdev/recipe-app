/*
path :           components/ingredient/IngredientCard.tsx
tag :            ["ingredient", "component", "card", "ui"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Carte d'affichage d'un Ingredient (liste de lignes
                 saveIngredients). Présentation pure : pas de logique métier.
                 Affiche les lignes + slot d'actions.
flow:            IngredientCard(props) → Card → liste des lignes →
                 {actions}.
ecosystem:       Ingredient = [ ...voir lib/validations/ingredient.ts... ]
relatedFiles:    ["@/lib/validations/ingredient", "@/components/ui/card",
                  "@/components/ui/badge"]
imports:         ["react", "@/components/ui/card", "@/components/ui/badge",
                  "@/lib/validations/ingredient"]
exports:         ["IngredientCard", "IngredientCardProps"]
useBy:           ["@/app/(app)/business/reciepe/ingredients/page.tsx",
                  "@/app/(app)/business/reciepe/ingredients/trash/page.tsx"]

userStories:     ["*en tant que je veux voir une carte d'ingrédient"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { IngredientLineInput } from "@/lib/validations/ingredient";

export type IngredientCardProps = {
  id: string;
  saveIngredients: unknown;
  actions?: React.ReactNode;
};

function readLines(value: unknown): IngredientLineInput[] {
  if (!Array.isArray(value)) return [];
  return value as IngredientLineInput[];
}

export function IngredientCard({
  id,
  saveIngredients,
  actions,
}: IngredientCardProps) {
  const lines = readLines(saveIngredients);

  return (
    <Card className="flex h-full flex-col border-border/60">
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle className="text-sm font-mono text-muted-foreground">
          {id.slice(0, 8)}
        </CardTitle>
        {actions}
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {lines.length === 0 ? (
          <p className="text-xs text-muted-foreground">Aucune ligne</p>
        ) : (
          lines.map((line, index) => (
            <div
              key={`${id}-${index}`}
              className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border/40 p-2"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{line.name}</p>
                {line.note ? (
                  <p className="truncate text-xs text-muted-foreground">
                    {line.note}
                  </p>
                ) : null}
              </div>
              <div className="flex items-center gap-1.5">
                <Badge variant="secondary" className="text-[10px]">
                  {line.category}
                </Badge>
                <Badge variant="outline" className="text-[10px] tabular-nums">
                  {line.quantity} {line.unit}
                </Badge>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}