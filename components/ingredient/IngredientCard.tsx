/*
path :           components/ingredient/IngredientCard.tsx
tag :            ["ingredient", "card", "client", "accent", "emerald"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Carte d'un ingrédient (utilisée en vue grille). Affiche nom,
                 catégories badges, allergènes badges, prix formaté + unité,
                 actions (Voir / Modifier / Supprimer). Surface colorée via
                 CardSurface tone="emerald" (aligné sur WorkspaceDetailView →
                 Ingrédients).

                 ⚠️ Pas de champ `status` dans le schéma → pas de badge
                 "Archivé". Voir la note en tête de phase.

flow :           props ingredient + callbacks → CardSurface emerald → carte
                 avec boutons.

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/lib/ingredient/types.ts", "@/components/shared/AccentCard.tsx"]
imports :        ["next/link", "lucide-react", "@/components/ui/button", "@/components/ui/badge", "@/components/shared/AccentCard", "@/lib/ingredient/types"]
exports :        ["IngredientCard"]
useBy :          ["@/components/ingredient/IngredientGrid.tsx"]

userStories :    ["*en tant qu'utilisateur je veux voir une carte compacte de mon ingrédient"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import Link from "next/link";
import { Pencil, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CardSurface } from "@/components/shared/AccentCard";
import type { IngredientRow } from "@/lib/ingredient/types";

export type IngredientCardProps = {
  workspaceId: string;
  ingredient: IngredientRow;
  onEdit: (ingredient: IngredientRow) => void;
  onDelete: (ingredient: IngredientRow) => void;
};

function formatPrice(v: string) {
  const n = Number(v);
  if (Number.isNaN(n)) return v;
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(n);
}

export function IngredientCard({
  workspaceId,
  ingredient,
  onEdit,
  onDelete,
}: IngredientCardProps) {
  return (
    <CardSurface tone="emerald" className="flex h-full flex-col gap-3 p-4">
      <div>
        <div className="flex items-start justify-between gap-2">
          <span className="truncate font-medium">{ingredient.name}</span>
          <span className="shrink-0 text-sm font-medium">
            {formatPrice(ingredient.unitPrice)}
            {ingredient.defaultUnit ? (
              <span className="text-xs text-muted-foreground">
                {" "}/ {ingredient.defaultUnit}
              </span>
            ) : null}
          </span>
        </div>
        {ingredient.description && (
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
            {ingredient.description}
          </p>
        )}
      </div>

      {(ingredient.categories.length > 0 || ingredient.allergens.length > 0) && (
        <div className="flex flex-col gap-1.5">
          {ingredient.categories.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {ingredient.categories.map((c) => (
                <Badge key={c.id} variant="secondary" className="text-xs">
                  {c.name}
                </Badge>
              ))}
            </div>
          )}
          {ingredient.allergens.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {ingredient.allergens.map((a) => (
                <Badge key={a.id} variant="destructive" className="text-xs">
                  {a.name}
                </Badge>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mt-auto flex items-center justify-end gap-1">
        <Link
          href={`/business/workspaces/${workspaceId}/ingredients/${ingredient.id}`}
          aria-label={`Voir ${ingredient.name}`}
          className="inline-flex h-11 w-11 items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ExternalLink className="h-4 w-4" />
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-11 w-11"
          onClick={() => onEdit(ingredient)}
          aria-label={`Modifier ${ingredient.name}`}
        >
          <Pencil className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-11 w-11 text-destructive"
          onClick={() => onDelete(ingredient)}
          aria-label={`Supprimer ${ingredient.name}`}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </CardSurface>
  );
}