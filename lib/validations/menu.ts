/*
path :           lib/validations/menu.ts
tag :            ["menu", "validation", "zod", "workspace", "team", "helper"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Schémas Zod du domaine Menu (offre restaurant).
                 Couvre : Menu, MenuSection, MenuItem.
                 IMPORTANT — MenuItem est INDÉPENDANT : il ne porte pas de
                 menuId ni de sectionId, seulement un champ `Section` (string)
                 qui peut être vide ("" = non assignée) et qui doit
                 correspondre au `name` d'un MenuSection du même team quand
                 il est renseigné. Pas de prix en DB.
flow:            createMenuSchema / updateMenuSchema ;
                 createMenuSectionSchema / updateMenuSectionSchema ;
                 createMenuItemSchema / updateMenuItemSchema.
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/lib/db"]
imports:         ["zod"]
exports:         ["createMenuSchema", "updateMenuSchema",
                  "createMenuSectionSchema", "updateMenuSectionSchema",
                  "createMenuItemSchema", "updateMenuItemSchema",
                  "CreateMenuInput", "UpdateMenuInput",
                  "CreateMenuSectionInput", "UpdateMenuSectionInput",
                  "CreateMenuItemInput", "UpdateMenuItemInput"]
useBy:           ["@/app/actions/menu/createMenu.ts",
                  "@/app/actions/menu/updateMenu.ts",
                  "@/app/actions/menu/createMenuSection.ts",
                  "@/app/actions/menu/updateMenuSection.ts",
                  "@/app/actions/menu/createMenuItem.ts",
                  "@/app/actions/menu/updateMenuItem.ts",
                  "@/components/menu/MenuForm.tsx",
                  "@/components/menu/MenuSectionForm.tsx",
                  "@/components/menu/MenuItemForm.tsx"]

userStories:     ["*en tant que je veux gérer la carte d'un restaurant",
                  "*en tant que je veux organiser les plats par section",
                  "*en tant que je veux marquer un plat en rupture"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
import { z } from "zod";

const cuidSchema = z.string().cuid("Identifiant invalide");
const statusSchema = z
  .enum(["ACTIVE", "INACTIVE", "ARCHIVED"])
  .default("ACTIVE");

/* ─────────────────────────────────────────────
   Menu
   ───────────────────────────────────────────── */
const menuBaseSchema = z.object({
  workspaceId: cuidSchema,
  teamId: cuidSchema,
  name: z.string().trim().min(1, "Le nom est requis").max(120),
  description: z.string().trim().max(1000).optional().nullable(),
  displayOrder: z.number().int().nonnegative().default(0),
  status: statusSchema,
});

export const createMenuSchema = menuBaseSchema;

export const updateMenuSchema = menuBaseSchema.partial().extend({
  id: cuidSchema,
});

export type CreateMenuInput = z.infer<typeof createMenuSchema>;
export type UpdateMenuInput = z.infer<typeof updateMenuSchema>;

/* ─────────────────────────────────────────────
   MenuSection
   ───────────────────────────────────────────── */
const menuSectionBaseSchema = z.object({
  workspaceId: cuidSchema,
  teamId: cuidSchema,
  menuId: cuidSchema,
  name: z.string().trim().min(1, "Le nom est requis").max(120),
  description: z.string().trim().max(1000).optional().nullable(),
  displayOrder: z.number().int().nonnegative().default(0),
  status: statusSchema,
});

export const createMenuSectionSchema = menuSectionBaseSchema;

export const updateMenuSectionSchema = menuSectionBaseSchema.partial().extend({
  id: cuidSchema,
});

export type CreateMenuSectionInput = z.infer<typeof createMenuSectionSchema>;
export type UpdateMenuSectionInput = z.infer<typeof updateMenuSectionSchema>;

/* ─────────────────────────────────────────────
   MenuItem
   ─────────────────────────────────────────────
   INDÉPENDANT : pas de menuId, pas de sectionId.
   `Section` peut être "" (non assignée) ; quand renseignée, elle doit
   correspondre au `name` d'un MenuSection du même team — vérification
   dans les actions (createMenuItem / updateMenuItem).
   Pas de `price` : calculé côté front.
   ───────────────────────────────────────────── */
const menuItemBaseSchema = z.object({
  workspaceId: cuidSchema,
  teamId: cuidSchema,
  Section: z.string().trim().max(120).default(""), // "" autorisé
  name: z.string().trim().min(1, "Le nom est requis").max(160),
  description: z.string().trim().max(1000).optional().nullable(),
  imageUrl: z.string().trim().url("URL invalide").optional().nullable(),
  isVegetarian: z.boolean().default(false),
  isVegan: z.boolean().default(false),
  isSpicy: z.boolean().default(false),
  isGlutenFree: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  displayOrder: z.number().int().nonnegative().default(0),
});

export const createMenuItemSchema = menuItemBaseSchema;

export const updateMenuItemSchema = menuItemBaseSchema.partial().extend({
  id: cuidSchema,
});

export type CreateMenuItemInput = z.infer<typeof createMenuItemSchema>;
export type UpdateMenuItemInput = z.infer<typeof updateMenuItemSchema>;
