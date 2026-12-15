/*
path :           lib/ingredient-category/json-schema.ts
tag :            ["ingredient-category", "schemas", "zod", "json-import", "client-safe"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Schémas Zod PURS pour l'import JSON des catégories
                 d'ingrédients. Séparés de json-import.ts pour que les
                 composants "use client" puissent importer les schémas sans
                 tirer le code serveur (Prisma/db) dans le bundle client —
                 c'est ce qui causait le panic Turbopack sur /ingredients.
                 - ingredientCategoryJsonRowSchema : ligne importable.
                 - ingredientCategoryJsonArraySchema : tableau validé.

flow :           importé par json-import.ts (serveur) ET par
                 lib/ingredient/schemas.ts (client-safe via IngredientJson
                 ImportDialog).

ecosystem :      IngredientCategory = [...]
relatedFiles :   ["@/lib/ingredient-category/json-import.ts", "@/lib/ingredient/schemas.ts"]
imports :        ["zod"]
exports :        ["ingredientCategoryJsonRowSchema", "ingredientCategoryJsonArraySchema", "IngredientCategoryImportRow"]
useBy :          ["@/lib/ingredient-category/json-import.ts", "@/lib/ingredient/schemas.ts"]

userStories :    ["*en tant que dev je veux pouvoir importer les schémas Zod des catégories dans un composant client sans bundler Prisma"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { z } from "zod";

export const ingredientCategoryJsonRowSchema = z.object({
  id: z.string().min(1, "id ne peut pas être vide si présent").optional(),
  name: z
    .string()
    .trim()
    .min(1, "Le nom est requis.")
    .max(120, "Le nom ne peut pas dépasser 120 caractères."),
  description: z
    .string()
    .trim()
    .max(500, "La description ne peut pas dépasser 500 caractères.")
    .optional(),
  displayOrder: z.number().int().nonnegative().optional(),
});

export type IngredientCategoryImportRow = z.infer<
  typeof ingredientCategoryJsonRowSchema
>;

export const ingredientCategoryJsonArraySchema = z
  .array(ingredientCategoryJsonRowSchema)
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