/*
path :           lib/allergen/schemas.ts
tag :            ["allergen", "schemas", "zod", "validation"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Schémas Zod du module Allergen. createAllergenSchema,
                 updateAllergenSchema (partiel), allergenJsonRowSchema (ligne
                 importable), allergenJsonArraySchema (refuse doublons d'ids
                 ET de noms, refuse tableau vide). Compatible Zod v4.
                 Utilisés par les actions (parse défensif) et par
                 AllergenJsonManager (validation live côté client).

flow :           Client form → schema.safeParse → affichage erreurs.
                 Server action → schema.parse → service.

ecosystem :      Allergen = [
                   "@/actions/allergen/actions.ts",
                   "@/app/superadmin/allergens/page.tsx",
                   "@/app/superadmin/layout.tsx",
                   "@/components/allergen/AllergenGrid.tsx",
                   "@/components/allergen/AllergenJsonManager.tsx",
                   "@/components/allergen/AllergenList.tsx",
                   "@/components/allergen/FormAllergen.tsx",
                   "@/lib/allergen/queries.ts",
                   "@/lib/allergen/schemas.ts",
                   "@/lib/allergen/service.ts",
                   "@/lib/allergen/types.ts",
                 ]
relatedFiles :   ["@/lib/allergen/types.ts"]
imports :        ["zod"]
exports :        [
                   "allergenNameSchema",
                   "createAllergenSchema",
                   "updateAllergenSchema",
                   "allergenJsonRowSchema",
                   "allergenJsonArraySchema",
                   "CreateAllergenFormValues",
                   "UpdateAllergenFormValues",
                 ]
useBy :          ["@/actions/allergen/actions.ts", "@/components/allergen/FormAllergen.tsx", "@/components/allergen/AllergenJsonManager.tsx"]

userStories :    ["*en tant que développeur je veux valider les entrées Allergen de manière cohérente client et serveur"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { z } from "zod";

export const allergenNameSchema = z
  .string({ message: "Nom requis" })
  .trim()
  .min(1, "Nom requis")
  .max(120, "Nom trop long (120 caractères max)");

const descriptionField = z
  .string()
  .trim()
  .max(500, "Description trop longue (500 caractères max)")
  .optional()
  .transform((v) => (v === "" || v === undefined ? undefined : v));

export const createAllergenSchema = z.object({
  name: allergenNameSchema,
  description: descriptionField,
});

export const updateAllergenSchema = z.object({
  name: allergenNameSchema.optional(),
  description: z
    .string()
    .trim()
    .max(500, "Description trop longue (500 caractères max)")
    .optional()
    .transform((v) => (v === "" ? undefined : v)),
});

export const allergenJsonRowSchema = z.object({
  id: z.string().min(1, "id ne peut pas être vide si présent").optional(),
  name: allergenNameSchema,
  description: z
    .string()
    .trim()
    .max(500, "Description trop longue (500 caractères max)")
    .optional(),
  displayOrder: z.number().int("displayOrder entier requis").min(0).optional(),
});

export const allergenJsonArraySchema = z
  .array(allergenJsonRowSchema)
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

export type CreateAllergenFormValues = z.input<typeof createAllergenSchema>;
export type UpdateAllergenFormValues = z.input<typeof updateAllergenSchema>;