/*
path :           actions/menu-item/actions.ts
tag :            ["menu-item", "actions", "server-action"]
projectId :      <UltimateBaseApp>
type :           action
generic :        false

role :           Wrappers explicites autour des Server Actions MenuItem.
                 - createMenuItemAction
                 - updateMenuItemAction
                 - deleteMenuItemAction
                 - reorderMenuItemsAction

                 ⚠️ Même contrainte "use server" : chaque export = fonction
                 async déclarée.

flow :           client → wrapper → action sous-jacente → ActionResult.

userStories :    ["*en tant qu'utilisateur je veux CRUD mes articles"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use server";

import type { ActionResult } from "@/lib/types/action-result";
import type { MenuItemRow } from "@/lib/menu/types";
import {
  createMenuItemAction as createMenuItemActionImpl,
  updateMenuItemAction as updateMenuItemActionImpl,
  deleteMenuItemAction as deleteMenuItemActionImpl,
  reorderMenuItemsAction as reorderMenuItemsActionImpl,
} from "@/actions/menu/actions";

export async function createMenuItemAction(
  workspaceId: string,
  teamId: string,
  menuId: string,
  sectionName: string,
  input: unknown,
): Promise<ActionResult<MenuItemRow>> {
  return createMenuItemActionImpl(
    workspaceId,
    teamId,
    menuId,
    sectionName,
    input,
  );
}

export async function updateMenuItemAction(
  itemId: string,
  menuId: string,
  workspaceId: string,
  teamId: string,
  input: unknown,
): Promise<ActionResult<MenuItemRow>> {
  return updateMenuItemActionImpl(itemId, menuId, workspaceId, teamId, input);
}

export async function deleteMenuItemAction(
  itemId: string,
  menuId: string,
  workspaceId: string,
  teamId: string,
): Promise<ActionResult<void>> {
  return deleteMenuItemActionImpl(itemId, menuId, workspaceId, teamId);
}

export async function reorderMenuItemsAction(
  workspaceId: string,
  teamId: string,
  menuId: string,
  sectionName: string,
  items: { id: string; displayOrder: number }[],
): Promise<ActionResult<void>> {
  return reorderMenuItemsActionImpl(
    workspaceId,
    teamId,
    menuId,
    sectionName,
    items,
  );
}