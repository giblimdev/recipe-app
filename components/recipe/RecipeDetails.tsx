/*
path :           components/recipe/RecipeDetails.tsx
tag :            ["recipe", "detail", "view", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue lecture seule des sections d'une recette :
                 - Général (titre, description, slug, catégorie, cuisine, difficulté, statut, tags)
                 - Rendement (portions, quantité + unité)
                 - Temps (prépa, cuisson, total)
                 - Composition (ingrédients)
                 - Instructions (étapes)
                 - Allergènes hérités (calculés depuis les ingrédients)
                 - Métadonnées

                 ⚠️ Allergènes : calculés en temps réel depuis les ingrédients
                 de la composition. Nécessite que le composant parent ait
                 inclus les données d'allergènes par ingrédient.

userStories :    ["*en tant qu'utilisateur je veux voir une vue complète de ma recette"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { Badge } from "@/components/ui/badge";
import type { RecipeRow } from "@/lib/recipe/types";

export type RecipeDetailsProps = {
  recipe: RecipeRow;
  /** Allergènes par ingrédient (id ingredient → liste allergènes). */
  allergensByIngredient?: Record<string, { id: string; name: string }[]>;
};

function formatDuration(min: number | null): string {
  if (min === null) return "—";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h}h` : `${h}h${m.toString().padStart(2, "0")}`;
}

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "Brouillon",
  PUBLISHED: "Publiée",
  ARCHIVED: "Archivée",
};
const DIFFICULTY_LABEL: Record<string, string> = {
  EASY: "Facile",
  MEDIUM: "Moyen",
  HARD: "Difficile",
};

export function RecipeDetails({
  recipe,
  allergensByIngredient,
}: RecipeDetailsProps) {
  const total =
    recipe.prepMinutes !== null || recipe.cookMinutes !== null
      ? (recipe.prepMinutes ?? 0) + (recipe.cookMinutes ?? 0)
      : null;

  // Calcul des allergènes hérités (unique par id)
  const allergenMap = new Map<string, { id: string; name: string }>();
  if (allergensByIngredient) {
    for (const line of recipe.ingredients) {
      if (line.ingredientId && allergensByIngredient[line.ingredientId]) {
        for (const a of allergensByIngredient[line.ingredientId]) {
          allergenMap.set(a.id, a);
        }
      }
    }
  }
  const allergens = Array.from(allergenMap.values());

  return (
    <div className="flex flex-col gap-4">
      {/* Général */}
      <section id="general" className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Général
        </h2>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase text-muted-foreground">Titre</dt>
            <dd className="mt-1 text-sm font-medium">{recipe.title}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">Slug</dt>
            <dd className="mt-1 font-mono text-xs">{recipe.slug}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Description
            </dt>
            <dd className="mt-1 text-sm">
              {recipe.description ?? (
                <span className="italic text-muted-foreground">Aucune</span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">Statut</dt>
            <dd className="mt-1">
              <Badge>{STATUS_LABEL[recipe.status]}</Badge>
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Catégorie
            </dt>
            <dd className="mt-1 text-sm">
              {recipe.category ?? (
                <span className="italic text-muted-foreground">Aucune</span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">Cuisine</dt>
            <dd className="mt-1 text-sm">
              {recipe.cuisine ?? (
                <span className="italic text-muted-foreground">Aucune</span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Difficulté
            </dt>
            <dd className="mt-1">
              <Badge variant="secondary">
                {DIFFICULTY_LABEL[recipe.difficulty]}
              </Badge>
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">Tags</dt>
            <dd className="mt-1 flex flex-wrap gap-1">
              {recipe.RecipeCategories.length === 0 ? (
                <span className="text-sm italic text-muted-foreground">
                  Aucun
                </span>
              ) : (
                recipe.RecipeCategories.map((t) => (
                  <Badge key={t} variant="outline">
                    {t}
                  </Badge>
                ))
              )}
            </dd>
          </div>
        </dl>
      </section>

      {/* Rendement */}
      <section id="rendement" className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Rendement
        </h2>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Portions
            </dt>
            <dd className="mt-1 text-sm">
              {recipe.servings ?? (
                <span className="italic text-muted-foreground">Non défini</span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Rendement physique
            </dt>
            <dd className="mt-1 text-sm">
              {recipe.yieldQuantity !== null ? (
                <>
                  {recipe.yieldQuantity}
                  {recipe.yieldUnit ? ` ${recipe.yieldUnit}` : ""}
                </>
              ) : (
                <span className="italic text-muted-foreground">Non défini</span>
              )}
            </dd>
          </div>
        </dl>
      </section>

      {/* Temps */}
      <section id="temps" className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Temps
        </h2>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Préparation
            </dt>
            <dd className="mt-1 text-sm">
              {formatDuration(recipe.prepMinutes)}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">Cuisson</dt>
            <dd className="mt-1 text-sm">
              {formatDuration(recipe.cookMinutes)}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">Total</dt>
            <dd className="mt-1 text-sm font-medium">
              {formatDuration(total)}
            </dd>
          </div>
        </dl>
      </section>

      {/* Composition */}
      <section id="composition" className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Composition ({recipe.ingredients.length})
        </h2>
        {recipe.ingredients.length === 0 ? (
          <p className="text-sm italic text-muted-foreground">
            Aucun ingrédient.
          </p>
        ) : (
          <ul className="flex flex-col gap-1">
            {recipe.ingredients.map((line) => (
              <li
                key={line.id}
                className="flex items-center gap-2 rounded-md border p-2 text-sm"
              >
                <span className="font-medium">{line.name}</span>
                {line.quantity !== null && (
                  <span className="text-muted-foreground">
                    {line.quantity}
                    {line.unit ? ` ${line.unit}` : ""}
                  </span>
                )}
                {line.description && (
                  <span className="text-xs italic text-muted-foreground">
                    — {line.description}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Instructions */}
      <section id="instructions" className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Instructions ({recipe.steps.length})
        </h2>
        {recipe.steps.length === 0 ? (
          <p className="text-sm italic text-muted-foreground">Aucune étape.</p>
        ) : (
          <ol className="flex flex-col gap-2">
            {recipe.steps.map((step, i) => (
              <li key={step.id} className="rounded-md border p-3 text-sm">
                <div className="flex items-start gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    <p>{step.instruction}</p>
                    {step.durationMin !== null && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        ⏱ {step.durationMin} min
                      </p>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Allergènes hérités */}
      <section
        id="allergenes"
        className="rounded-lg border p-4"
        aria-live="polite"
      >
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Allergènes hérités ({allergens.length})
        </h2>
        {allergens.length === 0 ? (
          <p className="text-sm italic text-muted-foreground">
            Aucun allergène détecté dans la composition.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1">
            {allergens.map((a) => (
              <Badge key={a.id} variant="destructive">
                {a.name}
              </Badge>
            ))}
          </div>
        )}
      </section>

      {/* Métadonnées */}
      <section id="metadata" className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Métadonnées
        </h2>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <dt className="text-xs uppercase text-muted-foreground">ID</dt>
            <dd className="mt-1 font-mono text-xs break-all">
              {recipe.recipeid}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Créée le
            </dt>
            <dd className="mt-1 text-sm">
              {new Intl.DateTimeFormat("fr-FR", {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(recipe.createdAt)}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Modifiée le
            </dt>
            <dd className="mt-1 text-sm">
              {new Intl.DateTimeFormat("fr-FR", {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(recipe.updatedAt)}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}