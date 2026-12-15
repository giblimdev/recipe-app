/*
path :           lib/recipe/types.ts
tag :            ["recipe", "types", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Types du référentiel Recipe (par workspace).
                 - RecipeRow : ligne DB enrichie (Decimals sérialisés string,
                   ingredients et steps inclus).
                 - RecipeIngredientLine / RecipeInstructionLine
                 - RecipeRef (id + name + defaultUnit + unitPrice) pour le
                   select d'ingrédients dans le formulaire.
                 - RecipeJsonRow : format JSON export/import.
                 - MissingIngredientRef (NOUVEAU) : ingrédient manquant
                   collecté lors d'un import. Champs :
                   * name (obligatoire) — nom tel qu'il apparaît dans le JSON
                   * usedInSlugs — slugs des recettes qui le requièrent
                   * defaultUnit? — unité suggérée (par l'IA)
                   * reason? — raison fournie par l'IA (contexte)
                 - ImportRecipeResult : résultat d'import avec
                   missingIngredients (fusion IA + détectés) et errors.

flow :           utilisé par schemas / queries / service / actions / components.

userStories :    ["*en tant qu'utilisateur je veux manipuler des recettes typées",
                  "*en tant qu'utilisateur je veux un feedback clair sur les ingrédients manquants après un import",
                  "*en tant qu'IA je veux signaler un ingrédient manquant avec son unité et une raison"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export type DifficultyValue = "EASY" | "MEDIUM" | "HARD";
export type RecipeStatusValue = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export type RecipeIngredientLine = {
  id: string;
  recipeId: string;
  name: string;
  description: string | null;
  /** Decimal(12,3) sérialisé en string pour passage client. */
  quantity: string | null;
  /** Enum Unit sérialisé. */
  unit: string | null;
  displayOrder: number;
  ingredientId: string | null;
};

export type RecipeInstructionLine = {
  id: string;
  recipeId: string;
  instruction: string;
  durationMin: number | null;
  displayOrder: number;
};

export type RecipeRow = {
  recipeid: string;
  workspaceId: string;
  teamId: string | null;
  authorId: string | null;
  displayOrder: number;
  category: string | null;
  cuisine: string | null;
  difficulty: DifficultyValue;
  language: string | null;
  title: string;
  slug: string;
  description: string | null;
  RecipeCategories: string[];
  imageUrl: string | null;
  servings: number | null;
  /** Decimal(12,3) → string. */
  yieldQuantity: string | null;
  yieldUnit: string | null;
  /** Decimal(12,2) → string. */
  unitEstimatedCost: string | null;
  status: RecipeStatusValue;
  prepMinutes: number | null;
  cookMinutes: number | null;
  createdAt: Date;
  updatedAt: Date;
  ingredients: RecipeIngredientLine[];
  steps: RecipeInstructionLine[];
};

export type RecipeRef = {
  id: string;
  name: string;
  defaultUnit: string | null;
  unitPrice: string;
};

export type CreateRecipeIngredientInput = {
  name: string;
  description?: string;
  ingredientId: string | null;
  quantity: number | null;
  unit: string | null;
};

export type CreateRecipeStepInput = {
  instruction: string;
  durationMin: number | null;
};

export type CreateRecipeInput = {
  title: string;
  slug: string;
  description?: string;
  category?: string;
  cuisine?: string;
  difficulty: DifficultyValue;
  status: RecipeStatusValue;
  RecipeCategories: string[];
  servings: number | null;
  yieldQuantity: number | null;
  yieldUnit: string | null;
  prepMinutes: number | null;
  cookMinutes: number | null;
  ingredients: CreateRecipeIngredientInput[];
  steps: CreateRecipeStepInput[];
};

export type UpdateRecipeInput = CreateRecipeInput;

export type RecipeJsonRow = {
  id?: string;
  title: string;
  slug: string;
  description?: string | null;
  category?: string | null;
  cuisine?: string | null;
  difficulty?: DifficultyValue;
  status?: RecipeStatusValue;
  RecipeCategories?: string[];
  servings?: number | null;
  yieldQuantity?: number | null;
  yieldUnit?: string | null;
  prepMinutes?: number | null;
  cookMinutes?: number | null;
  ingredients: {
    name: string;
    description?: string | null;
    ingredientId?: string | null;
    quantity?: number | null;
    unit?: string | null;
  }[];
  steps: { instruction: string; durationMin?: number | null }[];
};

/**
 * Ingrédient manquant collecté lors d'un import recettes.
 * - name (obligatoire) : nom tel qu'il apparaît dans le JSON source.
 * - usedInSlugs : slugs des recettes qui le requièrent (vide si signalé
 *   proactivement par l'IA sans recette associée).
 * - defaultUnit? : unité suggérée par l'IA (optionnel, pour aider la
 *   création ultérieure).
 * - reason? : contexte fourni par l'IA (ex: "Poule au pot nécessite une
 *   volaille entière").
 */
export type MissingIngredientRef = {
  name: string;
  usedInSlugs: string[];
  defaultUnit?: string;
  reason?: string;
};

/**
 * Résultat d'import JSON de recettes.
 * - created / updated / skipped : compteurs classiques.
 * - missingIngredients : ingrédients absents du workspace (à créer avant
 *   de relancer l'import). Fusionnés depuis deux sources :
 *   * ceux détectés à la volée (une recette qui ne peut pas être créée)
 *   * ceux fournis proactivement par l'IA dans `missingIngredients[]`
 *   Dédupliqués par nom (case-insensitive).
 * - errors : erreurs par ligne (index, slug, message).
 */
export type ImportRecipeResult = {
  created: number;
  updated: number;
  skipped: number;
  missingIngredients: MissingIngredientRef[];
  errors: { index: number; slug?: string; message: string }[];
};