/*
path :           actions/menu-item/actions.ts
tag :            ["menu-item", "actions", "server-action"]
projectId :      <UltimateBaseApp>
type :           action
generic :        false

role :           Alias des Server Actions MenuItem.

flow :           client → action → service → revalidatePath → ActionResult.

userStories :    ["*en tant qu'utilisateur je veux CRUD mes articles"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use server";

export {
  createMenuItemAction,
  updateMenuItemAction,
  deleteMenuItemAction,
  reorderMenuItemsAction,
} from "@/actions/menu/actions";