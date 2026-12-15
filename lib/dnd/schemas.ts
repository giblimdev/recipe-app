/*
path :           lib/dnd/schemas.ts
tag :            ["dnd", "schemas", "zod", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Schéma Zod partagé pour tous les reorder*Action.
                 - reorderItemSchema : un item { id, displayOrder }.
                 - reorderSchema : array + refine no-duplicate-ids.
                 Remplace les 6-7 copies locales `reorderXxxSchema` dispatchées
                 dans actions/[actionName]/actions.ts (Phase 4, 5, 6, 7, 8, 9).

                 ⚠️ Migration progressive : chaque actions/[actionName]/actions.ts peut
                 continuer à utiliser sa version locale sans rien casser.
                 Migrer vers ce schéma quand tu touches au fichier.

flow :           utilisé par les Server Actions de reorder.

userStories :    ["*en tant que développeur je veux un schéma DnD factorisé"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { z } from "zod";

export const reorderItemSchema = z.object({
  id: z.string().min(1, "L'id est requis."),
  displayOrder: z.number().int().nonnegative("displayOrder doit être ≥ 0."),
});

export const reorderSchema = z
  .array(reorderItemSchema)
  .refine(
    (items) => {
      const ids = items.map((i) => i.id);
      return new Set(ids).size === ids.length;
    },
    { message: "Les ids ne doivent pas être dupliqués." },
  );

export type ReorderItem = z.infer<typeof reorderItemSchema>;
export type ReorderPayload = z.infer<typeof reorderSchema>;