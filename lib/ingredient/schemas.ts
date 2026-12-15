/*
path :           lib/ingredient/schemas.ts
tag :            ["ingredient", "schemas", "zod", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Schémas Zod du référentiel Ingredient.
                 createIngredientSchema est utilisé AUSSI en update.

                 ⚠️ RÈGLE ZOD v4 : z.infer<> retourne l'OUTPUT type, mais
                 zodResolver expose le type INPUT. Pour que
                 useForm<z.infer<...>> + zodResolver(schema) fonctionne,
                 il faut input = output. Ça exclut .default(), .transform(),
                 .coerce(), .pipe().

                 Donc :
                 - categoryIds / allergenIds : PAS de .default([]) —
                   les 2 champs sont requis dans le formulaire et dans le
                   payload, le formulaire fournit [] via defaultValues.
                 - unitPrice : z.number() (pas z.coerce.number()).
                 - description : .optional().or(z.literal("")) → input =
                   output = string | undefined ✅.

flow :           utilisé par IngredientForm (zodResolver) et
                 actions/ingredient/actions.ts.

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
  // z.number() — le DOM input est converti via valueAsNumber: true
  unitPrice: z
    .number({ message: "Le prix doit être un nombre valide." })
    .min(0, "Le prix ne peut pas être négatif.")
    .max(9_999_999_999.99, "Le prix est trop élevé."),
  defaultUnit: z.enum(UNIT_VALUES).nullable().optional(),
  // ⚠️ PAS de .default([]) — sinon input ≠ output et zodResolver + useForm
  // refuse le typage. Le formulaire fournit toujours [] via defaultValues.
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