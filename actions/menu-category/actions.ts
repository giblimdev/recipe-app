/*
path :           actions/menu-category/actions.ts
tag :            ["menu-category", "actions", "server-action"]
projectId :      <UltimateBaseApp>
type :           action
generic :        false

role :           Wrappers explicites autour des Server Actions MenuSection.
                 - createMenuCategoryAction
                 - updateMenuCategoryAction
                 - deleteMenuCategoryAction
                 - reorderMenuCategoriesAction

                 ⚠️ Un fichier "use server" ne peut PAS faire
                 `export { X as Y } from "..."`. Chaque export doit être une
                 fonction async DÉCLARÉE dans le fichier. Donc on écrit des
                 wrappers explicites qui délèguent à l'action sous-jacente.

flow :           client → wrapper → action sous-jacente → ActionResult.

userStories :    ["*en tant qu'utilisateur je veux CRUD mes catégories commerciales"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use server";

import type { ActionResult } from "@/lib/types/action-result";
import type { MenuSectionRow } from "@/lib/menu/types";
import {
  createMenuSectionAction,
  updateMenuSectionAction,
  deleteMenuSectionAction,
  reorderMenuSectionsAction,
} from "@/actions/menu/actions";

export async function createMenuCategoryAction(
  menuId: string,
  workspaceId: string,
  teamId: string,
  input: unknown,
): Promise<ActionResult<MenuSectionRow>> {
  return createMenuSectionAction(menuId, workspaceId, teamId, input);
}

export async function updateMenuCategoryAction(
  sectionId: string,
  menuId: string,
  workspaceId: string,
  teamId: string,
  input: unknown,
): Promise<ActionResult<MenuSectionRow>> {
  return updateMenuSectionAction(
    sectionId,
    menuId,
    workspaceId,
    teamId,
    input,
  );
}

export async function deleteMenuCategoryAction(
  sectionId: string,
  menuId: string,
  workspaceId: string,
  teamId: string,
): Promise<ActionResult<void>> {
  return deleteMenuSectionAction(sectionId, menuId, workspaceId, teamId);
}

export async function reorderMenuCategoriesAction(
  menuId: string,
  workspaceId: string,
  teamId: string,
  items: { id: string; displayOrder: number }[],
): Promise<ActionResult<void>> {
  return reorderMenuSectionsAction(menuId, workspaceId, teamId, items);
}