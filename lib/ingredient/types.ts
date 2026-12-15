/*
path :           lib/ingredient/types.ts
tag :            ["ingredient", "types", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Types du référentiel Ingredient (par workspace).
                 - IngredientRow : ligne DB enrichie (Decimal → string, allergens/categories jointes).
                 - IngredientRef : paire { id, name } pour les selects.
                 - UsedInRecipe : recette utilisant cet ingrédient.
                 - CreateIngredientInput / UpdateIngredientInput.
                 - IngredientImportResult : résultat d'un import JSON ({created, updated, unchanged}).
                 - IngredientExportRow : forme sérialisable pour l'export JSON
                   (inclut categoryIds/allergenIds ET categoryNames/allergenNames).
                 - IngredientBatchImportResult : résultat d'un batch
                   { allergens?, categories?, ingredients? } — chaque sous-section
                   optionnelle (présente si fournie dans le JSON d'entrée).

flow :           utilisé par schemas / queries / service / actions / components.

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/lib/ingredient/schemas.ts"]
imports :        []
exports :        ["IngredientRow", "IngredientRef", "UsedInRecipe", "CreateIngredientInput", "UpdateIngredientInput", "IngredientImportResult", "IngredientExportRow", "IngredientBatchImportResult"]
useBy :          ["@/lib/ingredient/queries.ts", "@/components/ingredient/IngredientsView.tsx"]

userStories :    ["*en tant qu'utilisateur je veux manipuler des ingrédients typés",
                  "*en tant qu'utilisateur je veux un feedback clair après un import JSON",
                  "*en tant qu'utilisateur je veux un feedback clair après un batch import"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export type IngredientRow = {
  id: string;
  workspaceId: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  displayOrder: number;
  /** Enum Unit sérialisé (ex: "G", "KG", "PIECE"...). Null si non défini. */
  defaultUnit: string | null;
  /** Decimal(12,2) Prisma sérialisé en string pour passage client. */
  unitPrice: string;
  createdAt: Date;
  updatedAt: Date;
  allergens: { id: string; name: string }[];
  categories: { id: string; name: string }[];
};

export type IngredientRef = { id: string; name: string };

export type UsedInRecipe = {
  recipeId: string;
  title: string;
  slug: string;
  workspaceId: string | null;
};

export type CreateIngredientInput = {
  name: string;
  description?: string;
  unitPrice: number;
  defaultUnit?: string | null;
  categoryIds: string[];
  allergenIds: string[];
};

export type UpdateIngredientInput = CreateIngredientInput;

/** Résultat d'un import JSON en masse (pattern AllergenImportResult). */
export type IngredientImportResult = {
  created: number;
  updated: number;
  unchanged: number;
};

/** Forme sérialisable pour l'export JSON (utilisée par exportIngredientsAction). */
export type IngredientExportRow = {
  id: string;
  name: string;
  description?: string;
  unitPrice: number;
  defaultUnit?: string;
  categoryIds: string[];
  allergenIds: string[];
  categoryNames?: string[];
  allergenNames?: string[];
};

/** Résultat du batch : chaque sous-section optionnelle (présente si fournie). */
export type IngredientBatchImportResult = {
  allergens?: IngredientImportResult;
  categories?: IngredientImportResult;
  ingredients?: IngredientImportResult;
};