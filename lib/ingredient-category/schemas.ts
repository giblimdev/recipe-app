/*
path :           lib/ingredient-category/schemas.ts
tag :            ["ingredient-category", "schemas", "zod", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Schémas Zod du référentiel IngredientCategory.
                 createIngredientCategorySchema est utilisé AUSSI en update
                 (les champs sont identiques, name requis dans les deux cas).
                 La distinction create/update se fait au niveau de l'action
                 appelée — pas de schéma update séparé.

flow :           utilisé par FormIngredientCategory (zodResolver) et
                 actions/ingredient-category/actions.ts (parse serveur).

ecosystem :      IngredientCategory = [...]
relatedFiles :   ["@/lib/ingredient-category/types.ts"]
imports :        ["zod"]
exports :        ["createIngredientCategorySchema", "CreateIngredientCategoryFormValues", "reorderIngredientCategoriesSchema"]
useBy :          ["@/components/ingredient-category/FormIngredientCategory.tsx", "@/actions/ingredient-category/actions.ts"]

userStories :    ["*en tant que super admin je veux une validation Zod uniforme"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { z } from "zod";

export const createIngredientCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Le nom est requis.")
    .max(128, "Le nom ne peut pas dépasser 128 caractères."),
  description: z
    .string()
    .trim()
    .max(1000, "La description ne peut pas dépasser 1000 caractères.")
    .optional()
    .or(z.literal("")),
});

export type CreateIngredientCategoryFormValues = z.infer<
  typeof createIngredientCategorySchema
>;

export const reorderIngredientCategoriesSchema = z.array(
  z.object({
    id: z.string().min(1),
    displayOrder: z.number().int().nonnegative(),
  }),
);