/*
path :           lib/menu/types.ts
tag :            ["menu", "types", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Types Menu / MenuSection / MenuItem.

                 ⚠️ MenuItem.Section est une STRING qui référence le `name`
                 de MenuSection (pas d'FK id). Contrainte du schéma Prisma.
                 ⚠️ MenuItem n'a PAS de menuId → scopé au TEAM (workspaceId,
                 teamId). Donc deux menus d'une même team partagent leurs
                 items s'ils ont la même section name (limitation documentée).

flow :           utilisé par schemas / queries / service / actions / components.

userStories :    ["*en tant qu'utilisateur je veux manipuler des menus typés"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export type MenuStatus = "ACTIVE" | "DRAFT" | "ARCHIVED";

export type MenuRow = {
  id: string;
  workspaceId: string;
  teamId: string;
  displayOrder: number;
  name: string;
  description: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  sectionCount: number;
};

export type MenuSectionRow = {
  id: string;
  workspaceId: string;
  teamId: string;
  menuId: string;
  displayOrder: number;
  name: string;
  description: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
};

export type MenuItemRow = {
  id: string;
  workspaceId: string;
  teamId: string;
  recipeId: string | null;
  displayOrder: number;
  Section: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  isVegetarian: boolean;
  isVegan: boolean;
  isSpicy: boolean;
  isGlutenFree: boolean;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type RecipeRef = {
  id: string;
  title: string;
};

export type CreateMenuInput = {
  name: string;
  description?: string;
  status: MenuStatus;
};

export type UpdateMenuInput = CreateMenuInput;

export type CreateMenuSectionInput = {
  name: string;
  description?: string;
  status: MenuStatus;
};

export type UpdateMenuSectionInput = CreateMenuSectionInput;

export type CreateMenuItemInput = {
  name: string;
  description?: string;
  imageUrl?: string;
  recipeId: string | null;
  isVegetarian: boolean;
  isVegan: boolean;
  isSpicy: boolean;
  isGlutenFree: boolean;
  isAvailable: boolean;
};

export type UpdateMenuItemInput = CreateMenuItemInput;