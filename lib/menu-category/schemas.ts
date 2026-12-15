/*
path :           lib/menu-category/schemas.ts
tag :            ["menu-category", "schemas", "zod", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Alias des schemas MenuSection (create/update).
                 Réexporte `createMenuCategorySchema = createMenuSectionSchema`.

flow :           utilisé par MenuCategoryForm et actions.

userStories :    ["*en tant qu'utilisateur je veux une validation Zod uniforme"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export {
  createMenuSectionSchema as createMenuCategorySchema,
  type CreateMenuSectionFormValues as CreateMenuCategoryFormValues,
  reorderMenuSectionsSchema as reorderMenuCategoriesSchema,
  MENU_STATUS_VALUES,
  type MenuStatusValue,
} from "@/lib/menu/schemas";