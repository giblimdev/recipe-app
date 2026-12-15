/*
path :           components/shared/SortSelect.tsx
tag :            ["ui", "shared", "sort", "select", "dnd"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Select de tri avec badge visuel "Tri auto actif" lorsque la
                 valeur courante n'est pas "manual". La convention est que
                 le parent désactive le DnD quand tri ≠ manual.
                 Le badge est masqué sous sm: pour préserver l'espace mobile.

flow :           options[] + value + onChange → Select shadcn + badge.

ecosystem :      SharedUI = [ ... tableau complet ]
relatedFiles :   ["@/components/shared/ViewToggle.tsx", "@/components/dnd/SortableList.tsx"]
imports :        ["@/components/ui/select"]
exports :        ["SortSelect", "SortOption", "SortSelectProps"]
useBy :          ["@/components/allergen/AllergenList.tsx", "@/components/ingredient/IngredientList.tsx"]

userStories :    ["*en tant qu'utilisateur je veux trier une liste et savoir si un tri auto est actif"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";
// "use client" requis : Select shadcn contrôle l'ouverture du popover.

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type SortOption = {
  value: string;
  label: string;
};

export type SortSelectProps = {
  options: SortOption[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
  className?: string;
  showAutoBadge?: boolean;
};
 
export function SortSelect({
  options,
  value,
  onChange,
  ariaLabel = "Trier par",
  className,
  showAutoBadge = true,
}: SortSelectProps) {
  const isAuto = showAutoBadge && value !== "manual";

  return (
    <div className={`flex items-center gap-2 ${className ?? ""}`}>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={ariaLabel} className="h-11 w-full sm:w-56">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {isAuto && (
        <span
          className="hidden whitespace-nowrap text-xs text-muted-foreground sm:inline"
          role="status"
        >
          Tri auto actif
        </span>
      )}
    </div>
  );
}