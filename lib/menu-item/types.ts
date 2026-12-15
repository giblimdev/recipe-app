/*
path :           lib/menu-item/types.ts
tag :            ["menu-item", "types", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Alias de MenuItemRow sous le nom "MenuItem" (le modèle).
                 Réexporte inputs.

                 ⚠️ Écart schema : PAS de champ `price` (spec le demande).
                 ⚠️ Écart schema : PAS de champ `status` → mappé sur
                 `isAvailable: boolean` (Disponible/Indisponible).

flow :           utilisé par components/menu-item et actions/menu-item.

userStories :    ["*en tant qu'utilisateur je veux manipuler des articles typés"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export type {
  MenuItemRow,
  CreateMenuItemInput,
  UpdateMenuItemInput,
  RecipeRef,
} from "@/lib/menu/types";