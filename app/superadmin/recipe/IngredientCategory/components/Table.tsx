/*
path :           app/superadmin/recipe/IngredientCategory/components/Table.tsx
tag :            ["component", "ingredient-category", "table", "server"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Tableau d'affichage des catégories d'ingrédients. Server
                 Component pur (aucune interactivité propre, sauf le
                 DeleteButton qui est un Client Component importé).
                 Colonnes : Ordre / Nom / Description / Actions (lien Éditer
                 via ?form=<id>, bouton Supprimer). État vide géré en amont
                 par la page. Conçu pour être réutilisé (page admin + éventuel
                 dashboard de statistiques).

flow:            categories (IngredientCategoryRow[]) + basePath → table →
                 par ligne : <Link href={basePath?form=id}> + <DeleteButton>.

ecosystem:       IngredientCategory = [
                   "@/app/superadmin/recipe/IngredientCategory/components/Table.tsx",
                   "@/app/superadmin/recipe/IngredientCategory/components/DeleteButton.tsx",
                   "@/app/superadmin/recipe/IngredientCategory/actionIngredientCategory.ts",
                 ]
relatedFiles:    ["@/app/superadmin/recipe/IngredientCategory/components/DeleteButton.tsx",
                  "@/app/superadmin/recipe/IngredientCategory/actionIngredientCategory.ts",
                  "@/components/ui/button"]
imports:         ["next/link", "lucide-react",
                  "@/components/ui/button", "@/lib/utils",
                  "@/app/superadmin/recipe/IngredientCategory/actionIngredientCategory",
                  "@/app/superadmin/recipe/IngredientCategory/components/DeleteButton"]
exports:         ["IngredientCategoryTable"]
useBy:           ["@/app/superadmin/recipe/IngredientCategory/page.tsx"]

userStories:     ["*en tant que superadmin je veux voir la liste tabulaire des catégories avec des actions par ligne"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import Link from "next/link";
import { Pencil } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { IngredientCategoryRow } from "@/app/superadmin/recipe/IngredientCategory/actionIngredientCategory";
import { DeleteButton } from "@/app/superadmin/recipe/IngredientCategory/components/DeleteButton";

export type IngredientCategoryTableProps = {
  categories: IngredientCategoryRow[];
  basePath: string;
};

export function IngredientCategoryTable({
  categories,
  basePath,
}: IngredientCategoryTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
      <table className="w-full text-sm">
        <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th scope="col" className="w-16 px-4 py-3 text-left font-medium">
              Ordre
            </th>
            <th scope="col" className="px-4 py-3 text-left font-medium">
              Nom
            </th>
            <th
              scope="col"
              className="hidden px-4 py-3 text-left font-medium md:table-cell"
            >
              Description
            </th>
            <th scope="col" className="w-24 px-4 py-3 text-right font-medium">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <tr
              key={c.id}
              className="border-t transition-colors hover:bg-muted/30"
            >
              <td className="px-4 py-3 tabular-nums text-muted-foreground">
                {c.displayOrder}
              </td>
              <td className="px-4 py-3 font-medium">{c.name}</td>
              <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                {c.description || "—"}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1">
                  <Link
                    href={`${basePath}?form=${c.id}`}
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "icon-sm" }),
                    )}
                    aria-label={`Éditer ${c.name}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </Link>
                  <DeleteButton id={c.id} name={c.name} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}