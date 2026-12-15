/*
path :           lib/menu-category/types.ts
tag :            ["menu-category", "types", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Alias de MenuSectionRow sous le nom métier "MenuCategory".
                 Réexporte aussi les inputs et un type de ref minimal.

                 ⚠️ "MenuCategory" (catégorie commerciale de menu) ≠
                 "IngredientCategory" (Phase 4). Ne pas confondre.

flow :           utilisé par components/menu-category et actions/menu-category.

userStories :    ["*en tant qu'utilisateur je veux manipuler des catégories commerciales typées"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type {
  MenuSectionRow,
  CreateMenuSectionInput,
  UpdateMenuSectionInput,
} from "@/lib/menu/types";

export type MenuCategoryRow = MenuSectionRow;
export type CreateMenuCategoryInput = CreateMenuSectionInput;
export type UpdateMenuCategoryInput = UpdateMenuSectionInput;

/** Ref minimale pour le select du MenuItemForm. */
export type MenuCategoryRef = {
  id: string;
  name: string;
  menuId: string;
};