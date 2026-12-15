/*
path :           lib/recipe/json-schema.ts
tag :            ["recipe", "json", "schema", "zod", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Schéma JSON documenté pour l'export/import des recettes.
                 Contrairement au schéma de formulaire (createRecipeSchema),
                 celui-ci PEUT utiliser .default()/.optional() car il n'est
                 PAS utilisé par zodResolver — seulement par parse côté
                 json-import.

                 Format officiel :
                 [
                   {
                     "id": "optional",
                     "title": "string (required)",
                     "slug": "string (required)",
                     "ingredients": [ { "name": "...", ... } ],
                     "steps": [ { "instruction": "...", ... } ]
                   }
                 ]

userStories :    ["*en tant que super admin je veux importer/exporter des recettes via JSON"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { z } from "zod";
import {
  DIFFICULTY_VALUES,
  STATUS_VALUES,
  UNIT_VALUES,
} from "@/lib/recipe/schemas";

export const recipeJsonRowSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1).max(255),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(255)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug invalide (a-z, 0-9, -)."),
  description: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
  cuisine: z.string().nullable().optional(),
  difficulty: z.enum(DIFFICULTY_VALUES).optional(),
  status: z.enum(STATUS_VALUES).optional(),
  RecipeCategories: z.array(z.string()).optional(),
  servings: z.number().int().min(1).nullable().optional(),
  yieldQuantity: z.number().min(0).nullable().optional(),
  yieldUnit: z.enum(UNIT_VALUES).nullable().optional(),
  prepMinutes: z.number().int().min(0).nullable().optional(),
  cookMinutes: z.number().int().min(0).nullable().optional(),
  ingredients: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(255),
        description: z.string().nullable().optional(),
        ingredientId: z.string().nullable().optional(),
        quantity: z.number().min(0).nullable().optional(),
        unit: z.enum(UNIT_VALUES).nullable().optional(),
      }),
    )
    .default([]),
  steps: z
    .array(
      z.object({
        instruction: z.string().trim().min(1).max(2000),
        durationMin: z.number().int().min(0).nullable().optional(),
      }),
    )
    .default([]),
});

export const recipeJsonArraySchema = z.array(recipeJsonRowSchema);

export type RecipeJsonRowSchema = z.infer<typeof recipeJsonRowSchema>;