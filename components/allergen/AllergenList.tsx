/*
path :           components/allergen/AllergenList.tsx
tag :            ["allergen", "list", "dnd", "client", "a11y"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue liste des allergènes (lignes compactes) avec DnD via
                 SortableList. Chaque ligne affiche nom, description
                 tronquée, badge count ingrédients, actions Modifier/Supprimer.
                 Le reorder appelle reorderAllergensAction et notifie le
                 parent (onReordered) en cas de succès pour refresh. En cas
                 d'échec, toast erreur (rollback visuel géré par la relecture
                 des props au prochain render).

flow :           props.allergens → SortableList(renderItem) → ligne avec
                 actions → onEdit / onDelete / onReordered.

ecosystem :      Allergen = [
                   "@/actions/allergen/actions.ts",
                   "@/app/superadmin/allergens/page.tsx",
                   "@/app/superadmin/layout.tsx",
                   "@/components/allergen/AllergenGrid.tsx",
                   "@/components/allergen/AllergenJsonManager.tsx",
                   "@/components/allergen/AllergenList.tsx",
                   "@/components/allergen/AllergensView.tsx",
                   "@/components/allergen/FormAllergen.tsx",
                   "@/lib/allergen/queries.ts",
                   "@/lib/allergen/schemas.ts",
                   "@/lib/allergen/service.ts",
                   "@/lib/allergen/types.ts",
                 ]
relatedFiles :   ["@/components/dnd/SortableList.tsx", "@/components/shared/StatusBadge.tsx", "@/actions/allergen/actions.ts"]
imports :        [
                   "react",
                   "sonner",
                   "lucide-react",
                   "@/components/dnd/SortableList",
                   "@/components/shared/StatusBadge",
                   "@/components/ui/button",
                   "@/actions/allergen/actions",
                   "@/lib/allergen/types",
                 ]
exports :        ["AllergenList", "AllergenListProps"]
useBy :          ["@/components/allergen/AllergensView.tsx"]

userStories :    ["*en tant que super admin je veux voir, éditer, supprimer et réordonner les allergènes en liste"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";
// "use client" requis : actions toast + événements DnD + onClick.

import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SortableList } from "@/components/dnd/SortableList";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { reorderAllergensAction } from "@/actions/allergen/actions";
import type { AllergenRow } from "@/lib/allergen/types";

export type AllergenListProps = {
  allergens: AllergenRow[];
  dndDisabled: boolean;
  onEdit: (a: AllergenRow) => void;
  onDelete: (a: AllergenRow) => void;
  onReordered: () => void;
};

export function AllergenList({
  allergens,
  dndDisabled,
  onEdit,
  onDelete,
  onReordered,
}: AllergenListProps) {
  async function handleReorder(activeId: string, overId: string) {
    const oldIndex = allergens.findIndex((a) => a.id === activeId);
    const newIndex = allergens.findIndex((a) => a.id === overId);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = [...allergens];
    const [moved] = reordered.splice(oldIndex, 1);
    if (!moved) return;
    reordered.splice(newIndex, 0, moved);

    const payload = reordered.map((a, idx) => ({
      id: a.id,
      displayOrder: idx,
    }));

    const result = await reorderAllergensAction(payload);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }
    toast.success("Ordre enregistré.");
    onReordered();
  }

  return (
    <SortableList
      items={allergens}
      onReorder={handleReorder}
      disabled={dndDisabled}
      renderItem={(a) => (
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate font-medium">{a.name}</span>
              {a.ingredientCount > 0 && (
                <StatusBadge
                  label={`${a.ingredientCount} ingr.`}
                  tone="info"
                />
              )}
            </div>
            {a.description && (
              <p className="truncate text-xs text-muted-foreground">
                {a.description}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onEdit(a)}
              aria-label={`Modifier ${a.name}`}
              className="h-11 w-11"
            >
              <Pencil className="size-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onDelete(a)}
              aria-label={`Supprimer ${a.name}`}
              className="h-11 w-11 text-destructive hover:text-destructive"
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    />
  );
}