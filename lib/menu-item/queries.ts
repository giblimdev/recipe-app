/*
path :           lib/menu-item/queries.ts
tag :            ["menu-item", "queries", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Alias des queries MenuItem.
                 - getMenuItemsBySectionNames(workspaceId, teamId, sectionNames)
                 - getRecipesForMenu(workspaceId)

flow :           utilisé par les pages serveur.
 
userStories :    ["*en tant qu'utilisateur je veux lister les articles d'une catégorie"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export {
  getMenuItemsBySectionNames as getMenuItemsBySections,
  getRecipesForMenu,
} from "@/lib/menu/queries";