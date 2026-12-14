/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/page.tsx
tag :            ["page", "ingredient", "list", "server"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page liste du référentiel d'ingrédients. Résout le contexte,
                 fetch tous les ingrédients via listIngredientsAction, affiche
                 un tableau responsive (nom, catégories, unité, prix) et un CTA
                 « Nouvel ingrédient ». État vide réutilisable.

flow:            params → resolveRecipeContext → listIngredientsAction →
                 rendu tableau ou EmptyState.

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/empty-state.tsx",
                  "@/lib/constants.ts"]
imports:         ["next/link",
                  "@/components/ui/button",
                  "@/lib/constants",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/empty-state"]
exports:         ["default"]
useBy:           []

userStories:     ["*en tant qu'utilisateur je veux consulter tous mes ingrédients de référence"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { UNIT_META } from "@/lib/constants";
import { resolveRecipeContext } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe";
import { listIngredientsAction } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo";
import { EmptyState } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/empty-state";
import type { Unit } from "@/lib/generated/prisma/client";

type PageProps = { params: Promise<{ wslug: string; tslug: string }> };

function formatPrice(value: unknown): string {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return "—";
  return number.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
}

export default async function IngredientsPage({ params }: PageProps) {
  const { wslug, tslug } = await params;
  await resolveRecipeContext(wslug, tslug);
  const ingredients = await listIngredientsAction();

  const basePath = `/business/workspace/${wslug}/teams/${tslug}/recipe/ingredients`;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Ingrédients</h1>
          <p className="text-sm text-muted-foreground">
            {ingredients.length} ingrédient{ingredients.length > 1 ? "s" : ""} de référence
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" render={<Link href={`/business/workspace/${wslug}/teams/${tslug}/recipe`} />}>
            ← Recettes
          </Button>
          <Button render={<Link href={`${basePath}/new`} />}>Nouvel ingrédient</Button>
        </div>
      </header>

      {ingredients.length === 0 ? (
        <EmptyState
          title="Aucun ingrédient de référence"
          description="Ajoutez des ingrédients pour calculer automatiquement le coût des recettes."
          action={<Button render={<Link href={`${basePath}/new`} />}>Créer un ingrédient</Button>}
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th scope="col" className="px-3 py-2 text-left font-medium">Nom</th>
                <th scope="col" className="hidden px-3 py-2 text-left font-medium sm:table-cell">Catégories</th>
                <th scope="col" className="px-3 py-2 text-left font-medium">Unité</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">Prix unit.</th>
              </tr>
            </thead>
            <tbody>
              {ingredients.map((ingredient) => (
                <tr key={ingredient.id} className="border-t hover:bg-muted/20">
                  <td className="px-3 py-2">
                    <Link href={`${basePath}/${ingredient.id}`} className="font-medium hover:underline">
                      {ingredient.name}
                    </Link>
                  </td>
                  <td className="hidden px-3 py-2 text-muted-foreground sm:table-cell">
                    {ingredient.ingredientCategories.length === 0
                      ? "—"
                      : ingredient.ingredientCategories.map((c) => c.name).join(", ")}
                  </td>
                  <td className="px-3 py-2">
                    {ingredient.defaultUnit ? UNIT_META[ingredient.defaultUnit as Unit].symbol : "—"}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">{formatPrice(ingredient.unitPrice)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}