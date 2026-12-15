/*
path :           lib/menu-item/service.ts
tag :            ["menu-item", "service", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Alias des services MenuItem.
                 - createMenuItem
                 - updateMenuItem
                 - deleteMenuItem
                 - reorderMenuItems

flow :           utilisé par actions/menu-item.

userStories :    ["*en tant qu'utilisateur je veux CRUD mes articles"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export {
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  reorderMenuItems,
} from "@/lib/menu/service";