/*
path :           components/ingredient/IngredientDetails.tsx
tag :            ["ingredient", "detail", "view", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue lecture seule des champs d'un ingrédient :
                 - Général (nom, description)
                 - Classification (catégories, allergènes en badges)
                 - Coût (prix formaté + unité)
                 - Métadonnées (id, dates)

flow :           props ingredient → sections statiques.

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/lib/ingredient/types.ts"]
imports :        ["@/components/ui/badge", "@/lib/ingredient/types"]
exports :        ["IngredientDetails"]
useBy :          ["@/components/ingredient/IngredientDetailView.tsx"]

userStories :    ["*en tant qu'utilisateur je veux voir les détails d'un ingrédient"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { Badge } from "@/components/ui/badge";
import type { IngredientRow } from "@/lib/ingredient/types";

export type IngredientDetailsProps = {
  ingredient: IngredientRow;
};

function formatPrice(v: string) {
  const n = Number(v);
  if (Number.isNaN(n)) return v;
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(n);
}

function formatDate(d: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);
}

export function IngredientDetails({ ingredient }: IngredientDetailsProps) {
  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Général
        </h2>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase text-muted-foreground">Nom</dt>
            <dd className="mt-1 text-sm font-medium">{ingredient.name}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Description
            </dt>
            <dd className="mt-1 text-sm">
              {ingredient.description ?? (
                <span className="italic text-muted-foreground">Aucune</span>
              )}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Classification
        </h2>
        <dl className="flex flex-col gap-3">
          <div>
            <dt className="mb-1 text-xs uppercase text-muted-foreground">
              Catégories
            </dt>
            <dd className="flex flex-wrap gap-1">
              {ingredient.categories.length === 0 ? (
                <span className="text-sm italic text-muted-foreground">
                  Aucune
                </span>
              ) : (
                ingredient.categories.map((c) => (
                  <Badge key={c.id} variant="secondary">
                    {c.name}
                  </Badge>
                ))
              )}
            </dd>
          </div>
          <div>
            <dt className="mb-1 text-xs uppercase text-muted-foreground">
              Allergènes
            </dt>
            <dd className="flex flex-wrap gap-1">
              {ingredient.allergens.length === 0 ? (
                <span className="text-sm italic text-muted-foreground">
                  Aucun
                </span>
              ) : (
                ingredient.allergens.map((a) => (
                  <Badge key={a.id} variant="destructive">
                    {a.name}
                  </Badge>
                ))
              )}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Coût
        </h2>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Prix unitaire
            </dt>
            <dd className="mt-1 text-sm font-medium">
              {formatPrice(ingredient.unitPrice)}
              {ingredient.defaultUnit ? ` / ${ingredient.defaultUnit}` : ""}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Unité par défaut
            </dt>
            <dd className="mt-1 text-sm">
              {ingredient.defaultUnit ?? (
                <span className="italic text-muted-foreground">Non définie</span>
              )}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Métadonnées
        </h2>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <dt className="text-xs uppercase text-muted-foreground">ID</dt>
            <dd className="mt-1 font-mono text-xs break-all">
              {ingredient.id}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Créé le
            </dt>
            <dd className="mt-1 text-sm">{formatDate(ingredient.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Modifié le
            </dt>
            <dd className="mt-1 text-sm">{formatDate(ingredient.updatedAt)}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}