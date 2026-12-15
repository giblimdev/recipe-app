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

flow :           utilisé par schemas / queries / service / actions / components.

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/lib/ingredient/schemas.ts"]
imports :        []
exports :        ["IngredientRow", "IngredientRef", "UsedInRecipe", "CreateIngredientInput", "UpdateIngredientInput"]
useBy :          ["@/lib/ingredient/queries.ts", "@/components/ingredient/IngredientsView.tsx"]

userStories :    ["*en tant qu'utilisateur je veux manipuler des ingrédients typés"]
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