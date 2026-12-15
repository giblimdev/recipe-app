/*
path :           lib/menu/schemas.ts
tag :            ["menu", "schemas", "zod", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Schémas Zod Menu / MenuSection / MenuItem.
                 Règle Zod v4 : PAS de .default()/.coerce()/.transform()
                 pour que zodResolver + useForm<z.infer<>> fonctionne.

flow :           utilisé par MenuForm / MenuCategories / MenuItems / actions.

userStories :    ["*en tant qu'utilisateur je veux une validation Zod uniforme"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { z } from "zod";

export const MENU_STATUS_VALUES = ["ACTIVE", "DRAFT", "ARCHIVED"] as const;
export type MenuStatusValue = (typeof MENU_STATUS_VALUES)[number];

export const createMenuSchema = z.object({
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
  status: z.enum(MENU_STATUS_VALUES),
});

export type CreateMenuFormValues = z.infer<typeof createMenuSchema>;
export type UpdateMenuFormValues = CreateMenuFormValues;

export const createMenuSectionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Le nom est requis.")
    .max(128, "Le nom ne peut pas dépasser 128 caractères."),
  description: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .or(z.literal("")),
  status: z.enum(MENU_STATUS_VALUES),
});

export type CreateMenuSectionFormValues = z.infer<
  typeof createMenuSectionSchema
>;
export type UpdateMenuSectionFormValues = CreateMenuSectionFormValues;

export const createMenuItemSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Le nom est requis.")
    .max(255),
  description: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .or(z.literal("")),
  imageUrl: z
    .string()
    .trim()
    .max(1024)
    .optional()
    .or(z.literal("")),
  recipeId: z.string().nullable(),
  isVegetarian: z.boolean(),
  isVegan: z.boolean(),
  isSpicy: z.boolean(),
  isGlutenFree: z.boolean(),
  isAvailable: z.boolean(),
});

export type CreateMenuItemFormValues = z.infer<typeof createMenuItemSchema>;
export type UpdateMenuItemFormValues = CreateMenuItemFormValues;

export const reorderMenusSchema = z.array(
  z.object({
    id: z.string().min(1),
    displayOrder: z.number().int().nonnegative(),
  }),
);

export const reorderMenuSectionsSchema = reorderMenusSchema;
export const reorderMenuItemsSchema = reorderMenusSchema;