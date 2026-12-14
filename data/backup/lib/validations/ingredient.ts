/*
path :           lib/validations/ingredient.ts
tag :            ["ingredient", "validation", "zod"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Schémas Zod du domaine Ingredient : création, mise à jour,
                 soft/hard delete, bulk import. Expose les types inférés et
                 le schéma JSON de saveIngredients (tableau de lignes).
flow:            ingredientLineSchema → createIngredientSchema → updateIngredientSchema
                 → bulkImportIngredientsSchema. Tous exportés + types inférés.
ecosystem:       Ingredient = [
                   "@/app/(app)/business/reciepe/ingredients/[id]/edit/page.tsx",
                   "@/app/(app)/business/reciepe/ingredients/[id]/page.tsx",
                   "@/app/(app)/business/reciepe/ingredients/new/page.tsx",
                   "@/app/(app)/business/reciepe/ingredients/page.tsx",
                   "@/app/(app)/business/reciepe/ingredients/trash/page.tsx",
                   "@/app/actions/ingredient/bulkImportIngredients.ts",
                   "@/app/actions/ingredient/createIngredient.ts",
                   "@/app/actions/ingredient/hardDeleteIngredient.ts",
                   "@/app/actions/ingredient/restoreIngredient.ts",
                   "@/app/actions/ingredient/softDeleteIngredient.ts",
                   "@/app/actions/ingredient/updateIngredient.ts",
                   "@/components/ingredient/DeleteIngredientButton.tsx",
                   "@/components/ingredient/HardDeleteIngredientButton.tsx",
                   "@/components/ingredient/IngredientCard.tsx",
                   "@/components/ingredient/IngredientForm.tsx",
                   "@/components/ingredient/IngredientSelect.tsx",
                   "@/components/ingredient/RestoreIngredientButton.tsx",
                   "@/lib/json-templates/ingredient.ts",
                   "@/lib/ingredient/serialize-ingredients.ts",
                   "@/lib/validations/ingredient.ts",
                 ]
relatedFiles:    ["@/lib/prisma",
                  "@/app/actions/ingredient/createIngredient.ts",
                  "@/lib/ingredient/serialize-ingredients.ts"]
imports:         ["zod"]
exports:         ["ingredientLineSchema", "createIngredientSchema",
                  "updateIngredientSchema",
                  "bulkImportIngredientsSchema",
                  "IngredientLineInput",
                  "CreateIngredientInput",
                  "UpdateIngredientInput",
                  "BulkImportIngredientsInput"]
useBy:           ["@/app/actions/ingredient/createIngredient.ts",
                  "@/app/actions/ingredient/updateIngredient.ts",
                  "@/app/actions/ingredient/bulkImportIngredients.ts",
                  "@/components/ingredient/IngredientForm.tsx"]

userStories:     ["*en tant que je veux valider les ingrédients côté serveur"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { z } from "zod";

/* Ligne d'ingrédient stockée dans Ingredient.saveIngredients (JsonB) */
export const ingredientLineSchema = z.object({
  name: z.string().trim().min(1, "Le nom est requis").max(120),
  category: z
    .enum([
      "FRUIT", // 1. Fruit
      "VEGETABLE", // 2. Légume
      "MEAT", // 3. Viande
      "FISH", // 4. Poisson
      "SEAFOOD", // 5. Fruits de mer et crustacés
      "DAIRY_EGGS", // 6. Produits laitiers et œufs
      "CEREALS_STARCHES", // 7. Céréales, féculents et farines
      "SEASONINGS", // 8. Condiments, herbes aromatiques et épices
      "LEGUMES", // 9. Légumineuses
      "FATS_OILS", // 10. Matières grasses et huiles
      "SUGARS_SWEETS", // 11. Sucres, produits sucrants et confiserie
      "NUTS_SEEDS", // 12. Fruits à coque et graines
      "LIQUIDS", // 13. Produits et préparations liquides
      "SAUCES_PREPARATIONS", // 14. Sauces et préparations culinaires
      "ADDITIVES", // 15. Additifs et ingrédients techniques
      "PLANT_PROTEIN", // 16. Protéines végétales
      "OTHER", // 17. Autre
    ])
    .default("OTHER"),
  quantity: z.number().nonnegative().default(0),
  unit: z
    .enum(["G", "KG", "ML", "L", "UNIT", "TBSP", "TSP", "PINCH"])
    .default("G"),
  note: z.string().trim().max(280).optional().nullable(),
});

export const createIngredientSchema = z.object({
  saveIngredients: z
    .array(ingredientLineSchema)
    .min(1, "Au moins un ingrédient est requis"),
});

export const updateIngredientSchema = createIngredientSchema.partial().extend({
  id: z.string().cuid("Identifiant invalide"),
});

/* Import JSON : accepte un tableau d'objets ligne (les champs texte
   multilignes sont fournis par lib/json-templates/ingredient.ts) */
export const bulkImportIngredientsSchema = z.object({
  items: z.array(ingredientLineSchema).min(1),
});

export type IngredientLineInput = z.infer<typeof ingredientLineSchema>;
export type CreateIngredientInput = z.infer<typeof createIngredientSchema>;
export type UpdateIngredientInput = z.infer<typeof updateIngredientSchema>;
export type BulkImportIngredientsInput = z.infer<
  typeof bulkImportIngredientsSchema
>;
