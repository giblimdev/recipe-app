/*
path :           lib/recipe/schemas.ts
tag :            ["recipe", "schemas", "zod", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Schémas Zod du référentiel Recipe.
                 createRecipeSchema est utilisé en create ET edit.
                 ⚠️ Règle Zod v4 : PAS de .default(), .coerce(), .transform()
                 pour que zodResolver + useForm<z.infer<>> fonctionne.

flow :           utilisé par RecipeForm + actions/recipe.

userStories :    ["*en tant qu'utilisateur je veux une validation Zod uniforme"]
status :         wip
pathChecked :    ✔true 
metaDataChecked : ✔true 
scriptChecked :  ✔true
*/

import { z } from "zod";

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

export const DIFFICULTY_VALUES = ["EASY", "MEDIUM", "HARD"] as const;
export const STATUS_VALUES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

const ingredientLineSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Le nom de l'ingrédient est requis.")
    .max(255),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  ingredientId: z.string().nullable(),
  quantity: z.number().min(0).nullable(),
  unit: z.enum(UNIT_VALUES).nullable(),
});

const stepLineSchema = z.object({
  instruction: z
    .string()
    .trim()
    .min(1, "L'instruction est requise.")
    .max(2000),
  durationMin: z.number().int().min(0).nullable(),
});

export const createRecipeSchema = z.object({
  title: z.string().trim().min(1, "Le titre est requis.").max(255),
  slug: z
    .string()
    .trim()
    .min(1, "Le slug est requis.")
    .max(255)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug invalide (a-z, 0-9, -)."),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  category: z.string().trim().max(100).optional().or(z.literal("")),
  cuisine: z.string().trim().max(100).optional().or(z.literal("")),
  difficulty: z.enum(DIFFICULTY_VALUES),
  status: z.enum(STATUS_VALUES),
  RecipeCategories: z.array(z.string().min(1)),
  servings: z.number().int().min(1).nullable(),
  yieldQuantity: z.number().min(0).nullable(),
  yieldUnit: z.enum(UNIT_VALUES).nullable(),
  prepMinutes: z.number().int().min(0).nullable(),
  cookMinutes: z.number().int().min(0).nullable(),
  ingredients: z.array(ingredientLineSchema),
  steps: z.array(stepLineSchema),
});

export type CreateRecipeFormValues = z.infer<typeof createRecipeSchema>;

export const reorderRecipesSchema = z.array(
  z.object({
    id: z.string().min(1),
    displayOrder: z.number().int().nonnegative(),
  }),
);

/** Slugification simple, sans dépendance externe. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 200);
}