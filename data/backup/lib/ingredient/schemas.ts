/*
path :           lib/ingredient/schemas.ts
tag :            ["ingredient", "schemas", "zod", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Schémas Zod du référentiel Ingredient.
                 createIngredientSchema est utilisé AUSSI en update (champs
                 identiques, name + unitPrice requis dans les deux cas).
                 La distinction create/update se fait au niveau de l'action
                 appelée — pas de schéma update séparé.

                 ⚠️ unitPrice : z.coerce.number() pour accepter la string du
                 <input type="number">. Limite haute = 9999999999.99
                 (Decimal(12,2) → 10 chiffres avant la virgule + 2 après).
                 ⚠️ defaultUnit : z.enum des valeurs de l'enum Prisma Unit.

flow :           utilisé par IngredientForm (zodResolver) et
                 actions/ingredient/actions.ts (parse serveur).

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/lib/ingredient/types.ts"]
imports :        ["zod"]
exports :        ["createIngredientSchema", "CreateIngredientFormValues", "reorderIngredientsSchema", "UNIT_VALUES"]
useBy :          ["@/components/ingredient/IngredientForm.tsx", "@/actions/ingredient/actions.ts"]

userStories :    ["*en tant qu'utilisateur je veux une validation Zod uniforme"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { z } from "zod";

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
  unitPrice: z.coerce
    .number({ message: "Le prix doit être un nombre." })
    .min(0, "Le prix ne peut pas être négatif.")
    .max(9_999_999_999.99, "Le prix est trop élevé."),
  defaultUnit: z.enum(UNIT_VALUES).nullable().optional(),
  categoryIds: z.array(z.string().min(1)).default([]),
  allergenIds: z.array(z.string().min(1)).default([]),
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