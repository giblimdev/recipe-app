/*
path :           lib/ingredient/schemas.ts
tag :            ["ingredient", "schemas", "zod", "helper", "json-import", "batch"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Schémas Zod du référentiel Ingredient.
                 - createIngredientSchema (create + update)
                 - reorderIngredientsSchema
                 - ingredientJsonRowSchema / ingredientJsonArraySchema
                   (import ingrédients seuls — rétrocompat).
                   Accepte categoryIds + categoryNames ET allergenIds +
                   allergenNames (résolution côté service, insensible casse).
                 - ingredientBatchObjectSchema : squelette objet du batch
                   { allergens?, categories?, ingredients? }.
                 - ingredientBatchImportSchema : union
                   objet batch OU simple tableau (transformé en
                   { ingredients: [...] }). La transform est ANNOTÉE
                   `: IngredientBatchObject` pour que les 2 branches du
                   union aient le même type.
                 ⚠️ Import de ingredientCategoryJsonRowSchema depuis
                 @/lib/ingredient-category/json-schema (PUR Zod, client-safe)
                 et NON depuis json-import.ts (qui contient @/lib/db).
                 Sinon → panic Turbopack sur /ingredients.

                 ⚠️ RÈGLE ZOD v4 : createIngredientSchema est utilisé par
                 zodResolver + useForm. On garde input = output sur ce
                 schéma (pas de .default(), .coerce()).

flow :           utilisé par IngredientForm (zodResolver), actions/ingredient
                 et IngredientJsonImportDialog (validation live).

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/lib/ingredient/types.ts", "@/lib/allergen/schemas.ts", "@/lib/ingredient-category/json-schema.ts"]
imports :        ["zod", "@/lib/allergen/schemas", "@/lib/ingredient-category/json-schema"]
exports :        ["createIngredientSchema", "CreateIngredientFormValues", "reorderIngredientsSchema", "UNIT_VALUES", "UnitValue", "ingredientJsonRowSchema", "ingredientJsonArraySchema", "ingredientBatchObjectSchema", "ingredientBatchImportSchema", "IngredientImportRow", "IngredientBatchObject", "IngredientBatchImport"]
useBy :          ["@/components/ingredient/IngredientForm.tsx", "@/actions/ingredient/actions.ts", "@/components/ingredient/IngredientJsonImportDialog.tsx"]

userStories :    ["*en tant qu'utilisateur je veux une validation Zod uniforme",
                  "*en tant qu'utilisateur je veux importer plusieurs ingrédients en masse via JSON",
                  "*en tant qu'IA je veux générer un JSON valide avec des noms de catégories/allergènes",
                  "*en tant qu'utilisateur je veux importer allergènes + catégories + ingrédients en un seul JSON"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { z } from "zod";
import { allergenJsonRowSchema } from "@/lib/allergen/schemas";
import { ingredientCategoryJsonRowSchema } from "@/lib/ingredient-category/json-schema";

/** Valeurs de l'enum Prisma Unit (doit rester synchronisé avec schema.prisma). */
export const UNIT_VALUES = [
  "G",
  "KG",
  "ML",
  "CL",
  "L",
  "PIECE",
  "CUILLERE_A_CAFE",
  "CUILLERE_A_SOUPE",
  "PINCEE",
] as const;

export type UnitValue = (typeof UNIT_VALUES)[number];

export const createIngredientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Le nom est requis.")
    .max(255, "Le nom ne peut pas dépasser 255 caractères."),
  description: z
    .string()
    .trim()
    .max(1000, "La description ne peut pas dépasser 1000 caractères.")
    .optional()
    .or(z.literal("")),
  unitPrice: z
    .number({ message: "Le prix doit être un nombre valide." })
    .min(0, "Le prix ne peut pas être négatif.")
    .max(9_999_999_999.99, "Le prix est trop élevé."),
  defaultUnit: z.enum(UNIT_VALUES).nullable().optional(),
  categoryIds: z.array(z.string().min(1)),
  allergenIds: z.array(z.string().min(1)),
});

export type CreateIngredientFormValues = z.infer<
  typeof createIngredientSchema
>;

export const reorderIngredientsSchema = z.array(
  z.object({
    id: z.string().min(1),
    displayOrder: z.number().int().nonnegative(),
  }),
);

/* ------------------------------------------------------------------ */
/* Import JSON ingrédients seuls (rétrocompat)                         */
/* ------------------------------------------------------------------ */

export const ingredientJsonRowSchema = z.object({
  id: z.string().min(1, "id ne peut pas être vide si présent").optional(),
  name: z
    .string()
    .trim()
    .min(1, "Le nom est requis.")
    .max(255, "Le nom ne peut pas dépasser 255 caractères."),
  description: z
    .string()
    .trim()
    .max(1000, "La description ne peut pas dépasser 1000 caractères.")
    .optional(),
  unitPrice: z
    .number({ message: "Le prix doit être un nombre valide." })
    .min(0, "Le prix ne peut pas être négatif.")
    .max(9_999_999_999.99, "Le prix est trop élevé."),
  defaultUnit: z.enum(UNIT_VALUES).nullable().optional(),
  categoryIds: z.array(z.string().min(1)).optional(),
  categoryNames: z.array(z.string().trim().min(1)).optional(),
  allergenIds: z.array(z.string().min(1)).optional(),
  allergenNames: z.array(z.string().trim().min(1)).optional(),
});

export type IngredientImportRow = z.infer<typeof ingredientJsonRowSchema>;

export const ingredientJsonArraySchema = z
  .array(ingredientJsonRowSchema)
  .min(1, "Aucun élément à importer")
  .refine(
    (rows) => {
      const ids = rows
        .map((r) => r.id)
        .filter((id): id is string => Boolean(id));
      return new Set(ids).size === ids.length;
    },
    { message: "Identifiants dupliqués dans le JSON" },
  )
  .refine(
    (rows) => {
      const names = rows.map((r) => r.name);
      return new Set(names).size === names.length;
    },
    { message: "Noms dupliqués dans le JSON" },
  );

/* ------------------------------------------------------------------ */
/* Batch import : allergènes + catégories + ingrédients                */
/* ------------------------------------------------------------------ */

export const ingredientBatchObjectSchema = z
  .object({
    allergens: z
      .array(allergenJsonRowSchema)
      .min(1, "allergens ne peut pas être vide si présent")
      .optional(),
    categories: z
      .array(ingredientCategoryJsonRowSchema)
      .min(1, "categories ne peut pas être vide si présent")
      .optional(),
    ingredients: z
      .array(ingredientJsonRowSchema)
      .min(1, "ingredients ne peut pas être vide si présent")
      .optional(),
  })
  .refine(
    (obj) =>
      Boolean(
        obj.allergens?.length ||
          obj.categories?.length ||
          obj.ingredients?.length,
      ),
    {
      message:
        "Au moins un des champs allergens, categories ou ingredients doit être fourni",
    },
  );

export type IngredientBatchObject = z.infer<typeof ingredientBatchObjectSchema>;

export const ingredientBatchImportSchema = z.union([
  ingredientBatchObjectSchema,
  ingredientJsonArraySchema.transform(
    (arr): IngredientBatchObject => ({ ingredients: arr }),
  ),
]);

export type IngredientBatchImport = z.infer<typeof ingredientBatchImportSchema>;