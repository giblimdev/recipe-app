/*
path :           app/superadmin/recipe/Allergen/components/Table.tsx
tag :            ["component", "allergen", "table", "server"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Tableau d'affichage des allergènes. Server Component pur
                 (aucune interactivité propre, sauf le DeleteButton qui est
                 un Client Component importé). Colonnes : Ordre / Nom /
                 Description / Actions (lien Éditer via ?form=<id>, bouton
                 Supprimer).

flow:            allergens (AllergenRow[]) + basePath → table →
                 par ligne : <Link href={basePath?form=id}> + <DeleteButton>.

ecosystem:       Allergen = [
                   "@/app/superadmin/recipe/Allergen/components/Table.tsx",
                   "@/app/superadmin/recipe/Allergen/components/DeleteButton.tsx",
                   "@/app/superadmin/recipe/Allergen/actionAllergen.ts",
                 ]
relatedFiles:    ["@/app/superadmin/recipe/Allergen/components/DeleteButton.tsx",
                  "@/app/superadmin/recipe/Allergen/actionAllergen.ts",
                  "@/components/ui/button"]
imports:         ["next/link", "lucide-react",
                  "@/components/ui/button", "@/lib/utils",
                  "@/app/superadmin/recipe/Allergen/actionAllergen",
                  "@/app/superadmin/recipe/Allergen/components/DeleteButton"]
exports:         ["AllergenTable"]
useBy:           ["@/app/superadmin/recipe/Allergen/page.tsx"]

userStories:     ["*en tant que superadmin je veux voir la liste tabulaire des allergènes avec des actions par ligne"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import Link from "next/link";
import { Pencil } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AllergenRow } from "@/app/superadmin/recipe/Allergen/actionAllergen";
import { DeleteButton } from "@/app/superadmin/recipe/Allergen/components/DeleteButton";

export type AllergenTableProps = {
  allergens: AllergenRow[];
  basePath: string;
};

export function AllergenTable({ allergens, basePath }: AllergenTableProps) {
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
          {allergens.map((a) => (
            <tr
              key={a.id}
              className="border-t transition-colors hover:bg-muted/30"
            >
              <td className="px-4 py-3 tabular-nums text-muted-foreground">
                {a.displayOrder}
              </td>
              <td className="px-4 py-3 font-medium">{a.name}</td>
              <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                {a.description || "—"}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1">
                  <Link
                    href={`${basePath}?form=${a.id}`}
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "icon-sm" }),
                    )}
                    aria-label={`Éditer ${a.name}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </Link>
                  <DeleteButton id={a.id} name={a.name} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}