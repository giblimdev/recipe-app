/*
path :           lib/ingredient-category/types.ts
tag :            ["ingredient-category", "types", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Types du référentiel IngredientCategory.
                 - IngredientCategoryRow : ligne DB enrichie (count ingrédients).
                 - IngredientSummary : ingrédient rattaché (Decimal sérialisé).
                 - Inputs create/update.

flow :           utilisé par schemas / queries / service / actions / components.

ecosystem :      IngredientCategory = [
                   "@/actions/ingredient-category/actions.ts",
                   "@/app/superadmin/ingredient-categories/page.tsx",
                   "@/app/superadmin/ingredient-categories/[catIngId]/page.tsx",
                   "@/components/ingredient-category/IngredientCategoryList.tsx",
                   "@/components/ingredient-category/IngredientCategoryGrid.tsx",
                   "@/components/ingredient-category/FormIngredientCategory.tsx",
                   "@/components/ingredient-category/CategoryIngredientsList.tsx",
                   "@/components/ingredient-category/IngredientCategoriesView.tsx",
                   "@/components/ingredient-category/IngredientCategoryDetailView.tsx",
                   "@/lib/ingredient-category/types.ts",
                   "@/lib/ingredient-category/schemas.ts",
                   "@/lib/ingredient-category/queries.ts",
                   "@/lib/ingredient-category/service.ts",
                 ]
relatedFiles :   ["@/lib/ingredient-category/schemas.ts"]
imports :        []
exports :        ["IngredientCategoryRow", "IngredientCategorySummary", "IngredientSummary", "CreateIngredientCategoryInput", "UpdateIngredientCategoryInput"]
useBy :          ["@/lib/ingredient-category/queries.ts", "@/components/ingredient-category/IngredientCategoriesView.tsx"]

userStories :    ["*en tant que super admin je veux manipuler des catégories d'ingrédients typées"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export type IngredientCategoryRow = {
  id: string;
  name: string;
  description: string | null;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
  ingredientCount: number;
};

export type IngredientCategorySummary = {
  id: string;
  name: string;
  description: string | null;
  displayOrder: number;
};

export type IngredientSummary = {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  workspaceId: string | null;
  workspaceName: string | null;
  defaultUnit: string | null;
  /** Decimal sérialisé en string pour passage client. */
  unitPrice: string;
};

export type CreateIngredientCategoryInput = {
  name: string;
  description?: string;
};

export type UpdateIngredientCategoryInput = CreateIngredientCategoryInput;