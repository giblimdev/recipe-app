/*
path :           lib/menu-item/schemas.ts
tag :            ["menu-item", "schemas", "zod", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Alias de createMenuItemSchema.
                 ⚠️ Pas de champ `price` / `status` / `alt` (absents du
                 schéma Prisma — cf. note en tête de phase).

flow :           utilisé par MenuItemForm et actions.

userStories :    ["*en tant qu'utilisateur je veux une validation Zod uniforme"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export {
  createMenuItemSchema,
  type CreateMenuItemFormValues as CreateMenuItemFormValues,
  reorderMenuItemsSchema,
} from "@/lib/menu/schemas";