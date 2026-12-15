/*
path :           actions/menu-category/actions.ts
tag :            ["menu-category", "actions", "server-action"]
projectId :      <UltimateBaseApp>
type :           action
generic :        false

role :           Alias des Server Actions MenuSection.
                 - createMenuCategoryAction
                 - updateMenuCategoryAction
                 - deleteMenuCategoryAction
                 - reorderMenuCategoriesAction

flow :           client → action → service → revalidatePath → ActionResult.

userStories :    ["*en tant qu'utilisateur je veux CRUD mes catégories commerciales"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use server";

export {
  createMenuSectionAction as createMenuCategoryAction,
  updateMenuSectionAction as updateMenuCategoryAction,
  deleteMenuSectionAction as deleteMenuCategoryAction,
  reorderMenuSectionsAction as reorderMenuCategoriesAction,
} from "@/actions/menu/actions";