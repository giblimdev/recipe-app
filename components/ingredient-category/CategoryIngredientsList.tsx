/*
path :           components/ingredient-category/CategoryIngredientsList.tsx
tag :            ["ingredient-category", "detail", "list", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Liste des ingrédients rattachés à une catégorie.
                 Chaque item : image (fallback icône) + nom + description +
                 badge workspace (ou "Global" si workspaceId null) + prix
                 unitaire formaté. Lien vers la fiche ingrédient
                 (/superadmin/ingredients/[id]) — TODO : la route n'existe
                 pas encore, sera créée en phase ultérieure.

                 État vide : message explicatif.

                 ⚠️ unitPrice est un Decimal Prisma sérialisé en string par
                 la query. On l'affiche brut (ex. "12.50"). Le formatage
                 monétaire (locale, devise) pourra être ajouté quand on
                 aura la config workspace/currency.

flow :           props ingredients → grid responsive de cards.

ecosystem :      IngredientCategory = [...]
relatedFiles :   ["@/lib/ingredient-category/types.ts"]
imports :        ["next/link", "lucide-react", "@/components/ui/card", "@/components/ui/badge", "@/lib/ingredient-category/types"]
exports :        ["CategoryIngredientsList"]
useBy :          ["@/components/ingredient-category/IngredientCategoryDetailView.tsx"]

userStories :    ["*en tant que super admin je veux voir les ingrédients rattachés à une catégorie",
                  "*en tant que super admin je veux savoir si un ingrédient est global ou scopé workspace"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import Link from "next/link";
import { ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { IngredientSummary } from "@/lib/ingredient-category/types";

export type CategoryIngredientsListProps = {
  ingredients: IngredientSummary[];
};

export function CategoryIngredientsList({
  ingredients,
}: CategoryIngredientsListProps) {
  if (ingredients.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
        Aucun ingrédient rattaché à cette catégorie.
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {ingredients.map((ing) => (
        <li key={ing.id}>
          {/* TODO: la route /superadmin/ingredients/[id] sera créée plus tard. */}
          <Link
            href={`/superadmin/ingredients/${ing.id}`}
            className="flex h-full gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
              {ing.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={ing.imageUrl}
                  alt={ing.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImageIcon className="h-5 w-5 text-muted-foreground" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate font-medium">{ing.name}</span>
                <Badge
                  variant={ing.workspaceId ? "default" : "secondary"}
                  className="shrink-0"
                >
                  {ing.workspaceName ?? "Global"}
                </Badge>
              </div>
              {ing.description && (
                <p className="line-clamp-2 text-xs text-muted-foreground">
                  {ing.description}
                </p>
              )}
              <p className="mt-1 text-xs text-muted-foreground">
                {ing.unitPrice} €
                {ing.defaultUnit ? ` / ${ing.defaultUnit.toLowerCase()}` : ""}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}