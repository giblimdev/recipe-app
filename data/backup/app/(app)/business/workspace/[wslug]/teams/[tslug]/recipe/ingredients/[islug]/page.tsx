/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/[islug]/page.tsx
tag :            ["page", "ingredient", "detail", "server"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page détail d'un ingrédient. Résout le contexte, fetch via
                 getIngredientAction(id), notFound() si absent. Affiche nom,
                 description, image, unité par défaut, prix, allergènes,
                 catégories. Bouton retour vers la liste. Vue lecture seule
                 (une page d'édition dédiée pourra être ajoutée plus tard).

flow:            params → resolveRecipeContext → getIngredientAction →
                 notFound() ou rendu.

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts",
                  "@/lib/constants.ts"]
imports:         ["next/link",
                  "next/navigation",
                  "@/components/ui/button",
                  "@/lib/constants",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo",
                  "@/lib/generated/prisma/client"]
exports:         ["default"]
useBy:           []

userStories:     ["*en tant qu'utilisateur je veux consulter les détails d'un ingrédient"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { UNIT_META } from "@/lib/constants";
import { resolveRecipeContext } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe";
import { getIngredientAction } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo";
import type { Unit } from "@/lib/generated/prisma/client";

type PageProps = { params: Promise<{ wslug: string; tslug: string; islug: string }> };

function formatPrice(value: unknown): string {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return "—";
  return number.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
}

export default async function IngredientDetailPage({ params }: PageProps) {
  const { wslug, tslug, islug } = await params;
  await resolveRecipeContext(wslug, tslug);

  const ingredient = await getIngredientAction(islug);
  if (!ingredient) notFound();

  const basePath = `/business/workspace/${wslug}/teams/${tslug}/recipe/ingredients`;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="ghost" size="sm" render={<Link href={basePath} />}>← Retour aux ingrédients</Button>
      </header>

      <article className="flex flex-col gap-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="sm:col-span-1">
            <div className="aspect-square w-full overflow-hidden rounded-lg border bg-muted">
              {ingredient.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={ingredient.imageUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-6xl">🥕</div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-4 sm:col-span-2">
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-semibold">{ingredient.name}</h1>
              {ingredient.description && (
                <p className="text-sm text-muted-foreground">{ingredient.description}</p>
              )}
            </div>

            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs uppercase text-muted-foreground">Unité par défaut</dt>
                <dd>
                  {ingredient.defaultUnit
                    ? `${UNIT_META[ingredient.defaultUnit as Unit].label} (${UNIT_META[ingredient.defaultUnit as Unit].symbol})`
                    : "—"}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs uppercase text-muted-foreground">Prix unitaire</dt>
                <dd className="font-medium">{formatPrice(ingredient.unitPrice)}</dd>
              </div>
            </dl>

            <div className="flex flex-col gap-1">
              <h2 className="text-sm font-semibold">Allergènes</h2>
              {ingredient.allergens.length === 0 ? (
                <p className="text-xs text-muted-foreground">Aucun allergène associé.</p>
              ) : (
                <ul className="flex flex-wrap gap-1.5">
                  {ingredient.allergens.map((allergen) => (
                    <li
                      key={allergen.id}
                      className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900"
                    >
                      {allergen.name}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <h2 className="text-sm font-semibold">Catégories</h2>
              {ingredient.ingredientCategories.length === 0 ? (
                <p className="text-xs text-muted-foreground">Aucune catégorie.</p>
              ) : (
                <ul className="flex flex-wrap gap-1.5">
                  {ingredient.ingredientCategories.map((category) => (
                    <li
                      key={category.id}
                      className="inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-xs font-medium"
                    >
                      {category.name}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}