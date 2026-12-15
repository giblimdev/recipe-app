/*
path :           lib/menu-category/queries.ts
tag :            ["menu-category", "queries", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Alias des queries MenuSection.
                 - getMenuCategoriesByMenu(menuId)

flow :           utilisé par les pages serveur / Server Actions.

userStories :    ["*en tant qu'utilisateur je veux lister les catégories d'un menu"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export { getMenuSections as getMenuCategoriesByMenu } from "@/lib/menu/queries";