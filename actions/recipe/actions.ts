/*
path :           actions/recipe/actions.ts
tag :            ["recipe", "actions", "server-action", "json-import", "export", "reference", "ai"]
projectId :      <UltimateBaseApp>
type :           action
generic :        false

role :           6 Server Actions pour Recipe (scopées workspace).
                 - createRecipeAction(workspaceId, input)
                 - updateRecipeAction(id, workspaceId, input)
                 - deleteRecipeAction(id, workspaceId)
                 - reorderRecipesAction(workspaceId, items)
                 - importRecipesFromJsonAction(workspaceId, json) →
                   ImportRecipeResult (avec missingIngredients fusion IA + détectés)
                 - exportRecipeReferencesAction(workspaceId) →
                   { instructions (ultra-détaillé), ingredients, units,
                     difficulties, statuses, existingCategories,
                     sampleResponse (2 cas : complete + missing) } à fournir
                   à une IA.

                 RÈGLE "TOUT OU RIEN" :
                   Si l'IA détecte AU MOINS UN ingrédient manquant pour une
                   recette → elle répond par un objet { recipes: [],
                   missingIngredients: [...] } (aucune recette générée).
                   L'utilisateur crée les ingrédients, puis relance l'IA.
                   → Pas de recettes à moitié créées, un seul aller-retour.

                 sampleResponse montre les 2 cas (succès + manquants) pour
                 que l'IA imite le bon comportement.

                 ⚠️ Le texte est volontairement structuré en sections
                 markdown-like (═══) pour rester lisible collé dans n'importe
                 quelle IA (ChatGPT, Claude, Gemini, etc.).

flow :           client → action → service → revalidatePath → ActionResult.

ecosystem :      Recipe = [...]
relatedFiles :   ["@/lib/recipe/service.ts", "@/lib/recipe/json-import.ts", "@/lib/recipe/queries.ts", "@/lib/recipe/schemas.ts", "@/lib/errors/to-action-result.ts", "@/lib/errors/action-error.ts", "@/lib/auth/session.ts"]
imports :        ["next/cache", "@/lib/errors/to-action-result", "@/lib/errors/action-error", "@/lib/auth/session", "@/lib/recipe/service", "@/lib/recipe/json-import", "@/lib/recipe/queries", "@/lib/recipe/schemas", "@/lib/types/action-result", "@/lib/recipe/types"]
exports :        ["createRecipeAction", "updateRecipeAction", "deleteRecipeAction", "reorderRecipesAction", "importRecipesFromJsonAction", "exportRecipeReferencesAction"]
useBy :          ["@/components/recipe/RecipeForm.tsx", "@/components/recipe/RecipesView.tsx", "@/components/recipe/RecipeJsonManager.tsx"]

userStories :    ["*en tant qu'utilisateur je veux CRUD mes recettes",
                  "*en tant qu'utilisateur je veux importer des recettes via JSON",
                  "*en tant qu'IA je veux des instructions claires et sans ambiguïté pour générer un JSON valide",
                  "*en tant qu'IA je veux savoir exactement comment signaler les ingrédients manquants",
                  "*en tant qu'utilisateur je veux un seul aller-retour : créer les ingrédients puis relancer l'IA"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use server";

import { revalidatePath } from "next/cache";
import { toActionResult } from "@/lib/errors/to-action-result";
import { ActionError } from "@/lib/errors/action-error";
import { getSession } from "@/lib/auth/session";
import {
  createRecipe,
  updateRecipe,
  deleteRecipe,
  reorderRecipes,
} from "@/lib/recipe/service";
import { importRecipesBatch } from "@/lib/recipe/json-import";
import {
  getWorkspaceIngredientsForRecipe,
  getRecipesByWorkspace,
} from "@/lib/recipe/queries";
import {
  createRecipeSchema,
  reorderRecipesSchema,
  UNIT_VALUES,
  DIFFICULTY_VALUES,
  STATUS_VALUES,
} from "@/lib/recipe/schemas";
import type { ActionResult } from "@/lib/types/action-result";
import type {
  ImportRecipeResult,
  RecipeRow,
} from "@/lib/recipe/types";

const listPath = (workspaceId: string) =>
  `/business/workspaces/${workspaceId}/recipes`;
const detailPath = (workspaceId: string, recipeId: string) =>
  `${listPath(workspaceId)}/${recipeId}`;

export async function createRecipeAction(
  workspaceId: string,
  input: unknown,
): Promise<ActionResult<RecipeRow>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = createRecipeSchema.safeParse(input);
    if (!parsed.success) {
      throw ActionError.invalidData(
        "Données invalides.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const created = await createRecipe(workspaceId, parsed.data);
    revalidatePath(listPath(workspaceId));
    return created;
  });
}

export async function updateRecipeAction(
  recipeId: string,
  workspaceId: string,
  input: unknown,
): Promise<ActionResult<RecipeRow>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = createRecipeSchema.safeParse(input);
    if (!parsed.success) {
      throw ActionError.invalidData(
        "Données invalides.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const updated = await updateRecipe(recipeId, workspaceId, parsed.data);
    revalidatePath(listPath(workspaceId));
    revalidatePath(detailPath(workspaceId, recipeId));
    return updated;
  });
}

export async function deleteRecipeAction(
  recipeId: string,
  workspaceId: string,
): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    await deleteRecipe(recipeId, workspaceId);
    revalidatePath(listPath(workspaceId));
  });
}

export async function reorderRecipesAction(
  workspaceId: string,
  items: { id: string; displayOrder: number }[],
): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = reorderRecipesSchema.safeParse(items);
    if (!parsed.success) {
      throw ActionError.invalidData("Ordre invalide.");
    }

    await reorderRecipes(workspaceId, parsed.data);
    revalidatePath(listPath(workspaceId));
  });
}

/**
 * Import batch de recettes. Retourne un résultat détaillé incluant
 * missingIngredients (fusion des manquants détectés + ceux fournis
 * proactivement par l'IA).
 */
export async function importRecipesFromJsonAction(
  workspaceId: string,
  json: unknown,
): Promise<ActionResult<ImportRecipeResult>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const result = await importRecipesBatch(workspaceId, json);
    revalidatePath(listPath(workspaceId));
    return result;
  });
}

/* ------------------------------------------------------------------ */
/* Référentiel IA — instructions ultra-claires                        */
/* ------------------------------------------------------------------ */

const RECIPE_AI_INSTRUCTIONS = `INSTRUCTIONS POUR GÉNÉRER UN JSON VALIDE DE RECETTES
════════════════════════════════════════════════════════════════════════

⚠️  RÈGLE ABSOLUE — À LIRE EN PREMIER
────────────────────────────────────────────────────────────────────────
Avant de générer des recettes, tu DOIS vérifier que TOUS les
ingrédients nécessaires existent dans la liste \`ingredients\` fournie
ci-dessous (par \`id\` ou par \`name\` exact).

• Si TOUS les ingrédients existent → tu génères les recettes complètes.
• Si AU MOINS UN ingrédient manque (même un seul) → tu NE GÉNÈRES
  AUCUNE RECETTE. Tu réponds UNIQUEMENT par :

    {
      "recipes": [],
      "missingIngredients": [
        { "name": "Nom de l'ingrédient manquant",
          "defaultUnit": "KG",
          "reason": "Recette X nécessite cet ingrédient" }
      ]
    }

L'utilisateur créera ces ingrédients via l'onglet « Ingrédients »,
puis relancera la génération. Tu obtiendras alors une liste
\`ingredients\` complète et tu pourras générer les recettes.

⚠️  NE MÉLANGE JAMAIS recettes ET ingrédients manquants dans la même
    réponse. C'est l'un (recettes complètes) OU l'autre (manquants).

════════════════════════════════════════════════════════════════════════
FORMAT DE RÉPONSE — 2 CAS POSSIBLES
════════════════════════════════════════════════════════════════════════

CAS 1 — Tous les ingrédients existent (succès)
────────────────────────────────────────────────────────────────────────
{
  "recipes": [
    { /* recette 1 */ },
    { /* recette 2 */ }
  ],
  "missingIngredients": []
}

CAS 2 — Au moins un ingrédient manquant (blocage)
────────────────────────────────────────────────────────────────────────
{
  "recipes": [],
  "missingIngredients": [
    { "name": "Poule fermière", "defaultUnit": "KG", "reason": "Poule au pot" }
  ]
}

Retourne UNIQUEMENT du JSON valide (pas de markdown, pas de texte autour).

════════════════════════════════════════════════════════════════════════
CHAMPS D'UNE RECETTE (objet dans "recipes[]")
════════════════════════════════════════════════════════════════════════

OBLIGATOIRES :
  • title       (string, 1-255 chars) — titre affiché
  • slug        (string kebab-case a-z0-9-, 1-255 chars, UNIQUE dans le workspace)
  • ingredients (array, peut être vide [])
  • steps       (array, peut être vide [])

OPTIONNELS (omettre plutôt que "" ou null sauf indication) :
  • id          (string) — UNIQUEMENT pour mettre à jour une recette existante
  • description (string, ≤ 2000 chars)
  • category    (string, ≤ 100 chars, ex: "Plat principal")
  • cuisine     (string, ≤ 100 chars, ex: "Française")
  • difficulty  : "EASY" | "MEDIUM" | "HARD"           (défaut : "MEDIUM")
  • status      : "DRAFT" | "PUBLISHED" | "ARCHIVED"   (défaut : "DRAFT")
  • RecipeCategories (array de strings) — voir "existingCategories"
  • servings      (entier ≥ 1, ou null)
  • yieldQuantity (number ≥ 0, ou null)
  • yieldUnit     : une valeur de "units" (ou null)
  • prepMinutes   (entier ≥ 0, ou null)
  • cookMinutes   (entier ≥ 0, ou null)
 
════════════════════════════════════════════════════════════════════════
CHAMPS D'UN INGRÉDIENT (objet dans "ingredients[]" d'une recette)
════════════════════════════════════════════════════════════════════════

  • name         (string, OBLIGATOIRE, 1-255 chars) — nom affiché dans la recette
  • ingredientId (string, optionnel) — ID d'un ingrédient du référentiel
  • quantity     (number ≥ 0, ou null)
  • unit         : une valeur de "units" (ou null)
  • description  (string, optionnel)

RÈGLE DE RÉSOLUTION (côté backend) :
  1) Le backend essaie D'ABORD ingredientId
  2) Sinon il essaie name (insensible à la casse)
  → Utilise name EXACTEMENT tel qu'il apparaît dans la liste "ingredients".
  → Tu peux fournir ingredientId seul, name seul, ou les deux.

════════════════════════════════════════════════════════════════════════
CHAMPS D'UNE ÉTAPE (objet dans "steps[]" d'une recette)
════════════════════════════════════════════════════════════════════════

  • instruction (string, OBLIGATOIRE, 1-2000 chars)
  • durationMin (entier ≥ 0, optionnel)

════════════════════════════════════════════════════════════════════════
CHAMPS D'UN INGRÉDIENT MANQUANT (objet dans "missingIngredients[]")
════════════════════════════════════════════════════════════════════════

  • name        (string, OBLIGATOIRE) — nom exact de l'ingrédient à créer
  • defaultUnit (optionnel) — une valeur de "units" (ex: "KG")
  • reason      (string, optionnel, ≤ 500 chars) — pourquoi cet ingrédient
                  est nécessaire (ex: "Poule au pot nécessite une volaille")

════════════════════════════════════════════════════════════════════════
RÈGLES DE VALIDATION (le backend rejettera si non respecté)
════════════════════════════════════════════════════════════════════════

1. slug : lowercase, chiffres, tirets seulement. Ex: "poule-au-pot".
2. difficulty et status : EN MAJUSCULES uniquement (voir listes ci-dessus).
3. units : EN MAJUSCULES uniquement (voir liste "units" ci-dessous).
4. quantity, servings, prepMinutes, cookMinutes, yieldQuantity,
   durationMin : nombres (PAS de string "10").
5. RecipeCategories : tableau de strings, PAS une string unique.
6. Vérification obligatoire : chaque ingrédient listé dans
   "ingredients[]" d'une recette DOIT exister dans la liste
   \`ingredients\` fournie (par id ou name). Sinon → voir RÈGLE ABSOLUE.

════════════════════════════════════════════════════════════════════════
EXEMPLES CONCRETS
════════════════════════════════════════════════════════════════════════

L'objet \`sampleResponse\` ci-dessous contient DEUX exemples :
  • \`sampleResponse.complete\`    → cas où tous les ingrédients existent
  • \`sampleResponse.withMissing\` → cas où un ingrédient manque

Utilise le premier si tes recettes n'ont besoin que d'ingrédients
présents dans \`ingredients\`, sinon utilise le second.
════════════════════════════════════════════════════════════════════════`;

/**
 * Référentiel pour IA : liste des ingrédients du workspace + unités +
 * catégories recette existantes + 2 exemples (complete / withMissing)
 * + instructions ultra-claires (règle "tout ou rien").
 * À copier et donner à une IA pour qu'elle génère un JSON de recettes
 * valide, en bloquant si des ingrédients manquent.
 */
export async function exportRecipeReferencesAction(
  workspaceId: string,
): Promise<
  ActionResult<{
    instructions: string;
    ingredients: { id: string; name: string; defaultUnit: string | null }[];
    units: readonly string[];
    difficulties: readonly string[];
    statuses: readonly string[];
    existingCategories: string[];
    sampleResponse: {
      complete: Record<string, unknown>;
      withMissing: Record<string, unknown>;
    };
  }>
> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const [ingredientsRef, recipes] = await Promise.all([
      getWorkspaceIngredientsForRecipe(workspaceId),
      getRecipesByWorkspace(workspaceId),
    ]);

    // Catégories recette déjà utilisées (pour cohérence)
    const catSet = new Set<string>();
    for (const r of recipes) {
      for (const c of r.RecipeCategories) catSet.add(c);
    }
    const existingCategories = Array.from(catSet).sort((a, b) =>
      a.localeCompare(b, "fr"),
    );

    const firstIngredient = ingredientsRef[0];

    return {
      instructions: RECIPE_AI_INSTRUCTIONS,
      ingredients: ingredientsRef.map((i) => ({
        id: i.id,
        name: i.name,
        defaultUnit: i.defaultUnit,
      })),
      units: UNIT_VALUES,
      difficulties: DIFFICULTY_VALUES,
      statuses: STATUS_VALUES,
      existingCategories,
      sampleResponse: {
        // CAS 1 — tous les ingrédients existent → recettes complètes
        complete: {
          recipes: [
            {
              title: "Exemple de recette complète",
              slug: "exemple-recette-complete",
              description: "Description courte de la recette",
              category: "Plat principal",
              cuisine: "Française",
              difficulty: "EASY",
              status: "DRAFT",
              RecipeCategories: ["Plats principaux"],
              servings: 4,
              yieldQuantity: null,
              yieldUnit: null,
              prepMinutes: 15,
              cookMinutes: 30,
              ingredients: [
                {
                  name: firstIngredient?.name ?? "Nom d'ingrédient existant",
                  ingredientId: firstIngredient?.id ?? "id-existant",
                  quantity: 100,
                  unit: "G",
                },
                {
                  name: "Autre ingrédient existant",
                  quantity: 2,
                  unit: "PIECE",
                },
              ],
              steps: [
                { instruction: "Faire ceci…", durationMin: 5 },
                { instruction: "Puis cela…", durationMin: 10 },
              ],
            },
          ],
          missingIngredients: [],
        },
        // CAS 2 — un ingrédient manque → aucune recette générée
        withMissing: {
          recipes: [],
          missingIngredients: [
            {
              name: "Poule fermière",
              defaultUnit: "KG",
              reason: "La recette « Poule au pot » nécessite une volaille entière",
            },
            {
              name: "Bouquet garni",
              defaultUnit: "PIECE",
              reason: "La recette « Poule au pot » nécessite des aromates",
            },
          ],
        },
      },
    };
  });
}