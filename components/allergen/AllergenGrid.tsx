/*
path :           components/allergen/AllergenGrid.tsx
tag :            ["allergen", "grid", "dnd", "client", "a11y"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue grille (cartes) des allergènes avec DnD via SortableGrid.
                 Chaque carte affiche nom, description (2 lignes max), badge
                 count ingrédients, actions Modifier/Supprimer en pied de
                 carte. La poignée de drag est positionnée en haut à droite
                 par SortableGrid (via absolute).

flow :           identique à AllergenList mais en grille.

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
relatedFiles :   ["@/components/dnd/SortableGrid.tsx", "@/components/allergen/AllergenList.tsx", "@/actions/allergen/actions.ts"]
imports :        [
                   "react",
                   "sonner",
                   "lucide-react",
                   "@/components/dnd/SortableGrid",
                   "@/components/shared/StatusBadge",
                   "@/components/ui/button",
                   "@/actions/allergen/actions",
                   "@/lib/allergen/types",
                 ]
exports :        ["AllergenGrid", "AllergenGridProps"]
useBy :          ["@/components/allergen/AllergensView.tsx"]

userStories :    ["*en tant que super admin je veux voir les allergènes en grille de cartes"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";
// "use client" requis : actions toast + événements DnD + onClick.

import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SortableGrid } from "@/components/dnd/SortableGrid";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { reorderAllergensAction } from "@/actions/allergen/actions";
import type { AllergenRow } from "@/lib/allergen/types";

export type AllergenGridProps = {
  allergens: AllergenRow[];
  dndDisabled: boolean;
  onEdit: (a: AllergenRow) => void;
  onDelete: (a: AllergenRow) => void;
  onReordered: () => void;
};

export function AllergenGrid({
  allergens,
  dndDisabled,
  onEdit,
  onDelete,
  onReordered,
}: AllergenGridProps) {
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
    <SortableGrid
      items={allergens}
      onReorder={handleReorder}
      disabled={dndDisabled}
      renderItem={(a) => (
        <div className="flex h-full flex-col gap-2 p-4 pt-12">
          <div className="min-w-0">
            <h3 className="truncate text-base font-medium">{a.name}</h3>
            {a.description && (
              <p className="line-clamp-2 text-xs text-muted-foreground">
                {a.description}
              </p>
            )}
          </div>
          <div className="mt-auto flex items-center justify-between gap-2">
            {a.ingredientCount > 0 ? (
              <StatusBadge
                label={`${a.ingredientCount} ingr.`}
                tone="info"
              />
            ) : (
              <span className="text-xs text-muted-foreground">Inutilisé</span>
            )}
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
        </div>
      )}
    />
  );
}