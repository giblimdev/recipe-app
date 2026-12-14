/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/unit-badge.tsx
tag :            ["component", "recipe", "unit", "badge", "server"]
projectId:       <UltimateBaseApp>
type:            component
generic:         true

role:            Affichage lisible d'une quantité + unité ou d'une unité seule.
                 Server component pur (aucun hook), réutilisable dans les cartes,
                 la vue détail et les emails.

flow:            <UnitBadge quantity={250} unit={Unit.G} /> → "250 g".

ecosystem:       Recipe = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/unit-badge.tsx",
                 ]
relatedFiles:    ["@/lib/constants.ts",
                  "@/lib/utils/units.ts"]
imports:         ["@/lib/utils",
                  "@/lib/constants",
                  "@/lib/utils/units",
                  "@/lib/generated/prisma/client"]
exports:         ["UnitBadge",
                  "UnitBadgeProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-detail.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir 250 g plutôt que 250 G dans la recette"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { cn } from "@/lib/utils";
import { UNIT_META } from "@/lib/constants";
import { formatQuantity } from "@/lib/utils/units";
import type { Unit } from "@/lib/generated/prisma/client";

export type UnitBadgeProps = {
  unit: Unit;
  quantity?: number | null;
  className?: string;
  muted?: boolean;
};

export function UnitBadge({ unit, quantity, className, muted }: UnitBadgeProps) {
  const text =
    quantity !== undefined && quantity !== null
      ? formatQuantity(quantity, unit)
      : UNIT_META[unit].symbol;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium tabular-nums",
        muted && "text-muted-foreground",
        className,
      )}
    >
      {text}
    </span>
  );
}