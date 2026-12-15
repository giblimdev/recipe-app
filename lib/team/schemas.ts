/*
path :           lib/team/schemas.ts
tag :            ["team", "schemas", "zod", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Schémas Zod Team.
                 - createTeamSchema : name + slug + description + status
                   (utilisé par TeamForm modal).
                 - updateTeamSchema : name + description + status UNIQUEMENT
                   (pas de slug — le slug est immuable après création,
                   utilisé par l'édition inline de TeamDetails).
                 ⚠️ Règle Zod v4 : pas de .default()/.coerce() (input ≠ output).

flow :           utilisé par TeamForm / TeamDetails / actions/team.

userStories :    ["*en tant qu'utilisateur je veux une validation Zod uniforme"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { z } from "zod";

export const TEAM_STATUS_VALUES = ["ACTIVE", "ARCHIVED"] as const;
export type TeamStatusValue = (typeof TEAM_STATUS_VALUES)[number];

export const createTeamSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Le nom est requis.")
    .max(255, "Le nom ne peut pas dépasser 255 caractères."),
  slug: z
    .string()
    .trim()
    .min(1, "Le slug est requis.")
    .max(255)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug invalide (a-z, 0-9, -)."),
  description: z
    .string()
    .trim()
    .max(1000, "La description ne peut pas dépasser 1000 caractères.")
    .optional()
    .or(z.literal("")),
  status: z.enum(TEAM_STATUS_VALUES),
});

export type CreateTeamFormValues = z.infer<typeof createTeamSchema>;

export const updateTeamSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Le nom est requis.")
    .max(255),
  description: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .or(z.literal("")),
  status: z.enum(TEAM_STATUS_VALUES),
});

export type UpdateTeamFormValues = z.infer<typeof updateTeamSchema>;

export const reorderTeamsSchema = z.array(
  z.object({
    id: z.string().min(1),
    displayOrder: z.number().int().nonnegative(),
  }),
);

/** Slugification simple, cohérente avec recipe/schemas.ts. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 200);
}