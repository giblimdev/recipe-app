/*
path :           lib/validations/common.ts
tag :            ["core", "validations", "zod", "common"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        true

role :           Schémas Zod partagés : idSchema, slugSchema, displayOrderSchema,
                 paginationSchema, optionalTrimmedString, requiredTrimmedString,
                 reorderSchema (refuse ids/ordres dupliqués). Base commune à
                 tous les modules (allergen, ingredient-category, workspace,
                 ingredient, recipe, team, menu, menu-category, menu-item,
                 item-recipe).

flow :           importé par lib/validations/* de chaque feature et par
                 actions/[feature]/actions.ts pour valider les entrées.

ecosystem :      Socle = [
                   "@/lib/errors/action-error.ts",
                   "@/lib/errors/to-action-result.ts",
                   "@/lib/types/action-result.ts",
                   "@/lib/validations/common.ts",
                   "@/utils/slugify/index.ts",
                   "@/utils/units/index.ts",
                 ]
relatedFiles :   ["@/lib/validations/*.ts (par feature)"]
imports :        ["zod"]
exports :        [
                   "idSchema",
                   "slugSchema",
                   "displayOrderSchema",
                   "paginationSchema",
                   "optionalTrimmedString",
                   "requiredTrimmedString",
                   "reorderSchema",
                   "ReorderItem",
                 ]
useBy :          ["@/lib/validations/*.ts (par feature)", "@/actions/[feature]/actions.ts (par feature)"]

userStories :    ["*en tant que développeur je veux des schémas de validation partagés et réutilisables",
                  "*en tant que développeur je veux refuser les réordonnancements incohérents"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { z } from "zod";

export const idSchema = z
  .string({ message: "Identifiant requis" })
  .trim()
  .min(1, "Identifiant requis");

export const slugSchema = z
  .string()
  .trim()
  .min(1, "Slug requis")
  .max(80, "Slug trop long (80 caractères max)")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug invalide (minuscules, chiffres, tirets uniquement)",
  );

export const displayOrderSchema = z
  .number()
  .int("Ordre entier requis")
  .min(0, "Ordre positif ou nul")
  .default(0);

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const optionalTrimmedString = (max = 500) =>
  z
    .string()
    .trim()
    .max(max, `Texte trop long (${max} caractères max)`)
    .transform((v) => (v === "" ? undefined : v))
    .optional();

export const requiredTrimmedString = (label: string, max = 255) =>
  z
    .string()
    .trim()
    .min(1, `${label} requis`)
    .max(max, `${label} trop long (${max} caractères max)`);

export const reorderSchema = z
  .array(
    z.object({
      id: idSchema,
      displayOrder: displayOrderSchema,
    }),
  )
  .min(1, "Aucun élément à réordonner")
  .refine(
    (items) => new Set(items.map((i) => i.id)).size === items.length,
    { message: "Identifiants dupliqués dans le réordonnancement" },
  )
  .refine(
    (items) => new Set(items.map((i) => i.displayOrder)).size === items.length,
    { message: "Positions displayOrder dupliquées" },
  );

export type ReorderItem = z.infer<typeof reorderSchema>[number];