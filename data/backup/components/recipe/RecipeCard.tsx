/*
path :           components/recipe/RecipeCard.tsx
tag :            ["recipe", "component", "card", "ui"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Carte d'affichage d'une recette (contenu JsonB saveReciepes).
                 Présentation pure : pas de logique métier.
flow:            RecipeCard(props) → Card → titre, description, méta
                 (temps, portions), aperçu ingrédients, slot actions.
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/lib/validations/recipe", "@/components/ui/card",
                  "@/components/ui/badge"]
imports:         ["react", "@/components/ui/card", "@/components/ui/badge",
                  "@/lib/validations/recipe"]
exports:         ["RecipeCard", "RecipeCardProps"]
useBy:           ["@/app/(app)/business/reciepe/page.tsx",
                  "@/app/(app)/business/reciepe/trash/page.tsx"]

userStories:     ["*en tant que je veux voir une carte de recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { RecipeContentInput } from "@/lib/validations/recipe";

export type RecipeCardProps = {
  id: string;
  saveReciepes: unknown;
  actions?: React.ReactNode;
};

function readContent(value: unknown): RecipeContentInput | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as RecipeContentInput;
}

export function RecipeCard({ id, saveReciepes, actions }: RecipeCardProps) {
  const content = readContent(saveReciepes);

  if (!content) {
    return (
      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-sm font-mono text-muted-foreground">
            {id.slice(0, 8)}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground">
          Contenu invalide
        </CardContent>
      </Card>
    );
  }

  const totalTime = content.prepTimeMinutes + content.cookTimeMinutes;

  return (
    <Card className="flex h-full flex-col border-border/60">
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="min-w-0">
          <CardTitle className="truncate text-base">{content.title}</CardTitle>
          {content.description ? (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
              {content.description}
            </p>
          ) : null}
        </div>
        {actions}
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="secondary" className="text-[10px] tabular-nums">
            {totalTime} min
          </Badge>
          <Badge variant="outline" className="text-[10px] tabular-nums">
            {content.servings} pers.
          </Badge>
          <Badge variant="outline" className="text-[10px] tabular-nums">
            {content.ingredients.length} ingr.
          </Badge>
          <Badge variant="outline" className="text-[10px] tabular-nums">
            {content.steps.length} étapes
          </Badge>
        </div>
        {content.ingredients.length > 0 ? (
          <ul className="flex flex-col gap-0.5 text-xs text-muted-foreground">
            {content.ingredients.slice(0, 3).map((ing, i) => (
              <li key={i} className="truncate">
                • {ing.name} — {ing.quantity} {ing.unit}
              </li>
            ))}
            {content.ingredients.length > 3 ? (
              <li className="italic">
                + {content.ingredients.length - 3} autre(s)…
              </li>
            ) : null}
          </ul>
        ) : null}
      </CardContent>
    </Card>
  );
}