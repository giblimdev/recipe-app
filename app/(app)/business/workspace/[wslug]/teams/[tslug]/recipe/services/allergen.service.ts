/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/allergen.service.ts
tag :            ["service", "allergen", "recipe", "pure", "inco", "badge"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Agrégation des allergènes d'une recette à partir des ingrédients
                 liés au référentiel. Fonction PURE : reçoit un RecipeFull (ou
                 tout objet compatible avec AllergenAggregationInput) et retourne
                 un AllergenSummary trié (INCO d'abord par displayOrder, puis
                 hors INCO par ordre alphabétique FR). Injecte emoji et
                 description depuis INCO_ALLERGENS pour éviter une requête DB au
                 moment de l'affichage. Alimente allergen-badge et le filtre
                 "sans allergène".

flow:            pour chaque ingredient lié → pour chaque allergène → dédoublonnage
                 par nom → enrichissement INCO → tri stable → découpage en
                 codes (INCO) et extras (hors INCO).

ecosystem:       Recipe = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/allergen.service.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/cost.service.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/slug.service.ts",
                   "@/lib/constants.ts",
                   "@/lib/utils/units.ts",
                   "@/lib/validations/recipe.ts",
                   "@/types/recipe/index.ts",
                 ]
relatedFiles:    ["@/lib/constants.ts",
                  "@/types/recipe/index.ts"]
imports:         ["@/lib/constants",
                  "@/types/recipe"]
exports:         ["AllergenAggregationInput",
                  "aggregateAllergens"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/allergen-badge.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-detail.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir sur chaque recette les allergènes INCO de façon lisible et fiable"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { INCO_ALLERGENS, type IncoAllergenCode } from "@/lib/constants";
import type { AllergenEntry, AllergenSummary } from "@/types/recipe";

export type AllergenAggregationInput = {
  ingredients: Array<{
    ingredient: {
      allergens: Array<{ name: string; description: string | null }>;
    } | null;
  }>;
};

export function aggregateAllergens(input: AllergenAggregationInput): AllergenSummary {
  const byName = new Map<string, AllergenEntry>();

  for (const ri of input.ingredients) {
    if (!ri.ingredient) continue;
    for (const allergen of ri.ingredient.allergens) {
      if (byName.has(allergen.name)) continue;

      const inco = INCO_ALLERGENS.find((a) => a.name === allergen.name);
      byName.set(allergen.name, {
        name: allergen.name,
        code: (inco?.code ?? null) as IncoAllergenCode | null,
        emoji: inco?.emoji ?? null,
        description: allergen.description ?? inco?.description ?? null,
      });
    }
  }

  const entries = Array.from(byName.values());

  entries.sort((a, b) => {
    const aInco = a.code ? INCO_ALLERGENS.find((x) => x.code === a.code) : undefined;
    const bInco = b.code ? INCO_ALLERGENS.find((x) => x.code === b.code) : undefined;
    if (aInco && bInco) return aInco.displayOrder - bInco.displayOrder;
    if (aInco) return -1;
    if (bInco) return 1;
    return a.name.localeCompare(b.name, "fr");
  });

  const codes = entries
    .map((entry) => entry.code)
    .filter((code): code is IncoAllergenCode => code != null);
  const extras = entries.filter((entry) => entry.code == null).map((entry) => entry.name);

  return { all: entries, codes, extras };
}