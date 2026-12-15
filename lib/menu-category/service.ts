/*
path :           lib/menu-category/service.ts
tag :            ["menu-category", "service", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Alias des services MenuSection. Réexporte les 4 fonctions
                 sous les noms "MenuCategory*".

                 ⚠️ deleteMenuCategory BLOQUE si des MenuItems ont
                 Section === section.name (comportement déjà implémenté
                 dans lib/menu/service.ts::deleteMenuSection).

flow :           utilisé par actions/menu-category.

userStories :    ["*en tant qu'utilisateur je veux CRUD des catégories commerciales",
                  "*en tant qu'utilisateur je veux un message clair si la catégorie contient des articles"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export {
  createMenuSection as createMenuCategory,
  updateMenuSection as updateMenuCategory,
  deleteMenuSection as deleteMenuCategory,
  reorderMenuSections as reorderMenuCategories,
} from "@/lib/menu/service";