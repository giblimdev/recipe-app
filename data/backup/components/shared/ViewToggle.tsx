/*
path :           components/shared/ViewToggle.tsx
tag :            ["ui", "shared", "view-toggle", "localstorage", "a11y"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true 

role :           Segmented control liste/grille persistant le choix par module
                 dans localStorage (clé storageKey). Boutons 44×44, aria-pressed.
                 Désactive DnD côté parent quand tri auto (logique parent).

flow :           storageKey → lecture localStorage → state local → onChange.

ecosystem :      SharedUI = [ ... tableau complet ]
relatedFiles :   ["@/components/shared/SortSelect.tsx"]
imports :        ["react", "lucide-react", "@/components/ui/button"]
exports :        ["ViewToggle", "ViewMode", "ViewToggleProps"]
useBy :          ["@/app/superadmin/allergens/page.tsx", "@/app/business/workspaces/[workspaceId]/ingredients/page.tsx"]

userStories :    ["*en tant qu'utilisateur je veux basculer entre liste et grille et que mon choix soit conservé"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";
// "use client" requis : localStorage + state d'interaction.

import { useEffect, useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";

export type ViewMode = "list" | "grid";

export type ViewToggleProps = {
  storageKey: string;
  value?: ViewMode;
  onChange?: (value: ViewMode) => void;
  className?: string;
};

function isViewMode(v: string | null): v is ViewMode {
  return v === "list" || v === "grid";
}

export function ViewToggle({
  storageKey,
  value,
  onChange,
  className,
}: ViewToggleProps) {
  const [mode, setMode] = useState<ViewMode>(value ?? "list");

  useEffect(() => {
    if (value) return;
    if (typeof window === "undefined") return;
    const saved = localStorage.getItem(storageKey);
    if (isViewMode(saved)) setMode(saved);
  }, [storageKey, value]);

  const update = (next: ViewMode) => {
    setMode(next);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(storageKey, next);
      } catch {
        // localStorage indisponible (mode privé, quota) : on ignore
      }
    }
    onChange?.(next);
  };

  const current = value ?? mode;

  return (
    <div
      role="group"
      aria-label="Mode d'affichage"
      className={`inline-flex rounded-md border ${className ?? ""}`}
    >
      <Button
        type="button"
        variant={current === "list" ? "secondary" : "ghost"}
        size="icon"
        onClick={() => update("list")}
        aria-pressed={current === "list"}
        aria-label="Vue liste"
        className="h-11 w-11 rounded-r-none"
      >
        <List className="h-4 w-4" aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant={current === "grid" ? "secondary" : "ghost"}
        size="icon"
        onClick={() => update("grid")}
        aria-pressed={current === "grid"}
        aria-label="Vue grille"
        className="h-11 w-11 rounded-l-none"
      >
        <LayoutGrid className="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>
  );
}

/*
Error: Error: Calling setState synchronously within an effect can trigger cascading renders

Effects are intended to synchronize state between React and external systems such as manually updating the DOM, state management libraries, or other platform APIs. In general, the body of an effect should do one or both of the following:
* Update external systems with the latest state from React.
* Subscribe for updates from some external system, calling setState in a callback function when external state changes.

Calling setState synchronously within an effect body causes cascading renders that can hurt performance, and is not recommended. (https://react.dev/learn/you-might-not-need-an-effect).

C:\Users\jpheu\OneDrive - jean-philippe Heurteux\Bureau\recipe-app-v0\components\shared\ViewToggle.tsx:59:28
  57 |     if (typeof window === "undefined") return;
  58 |     const saved = localStorage.getItem(storageKey);
> 59 |     if (isViewMode(saved)) setMode(saved);
     |                            ^^^^^^^ Avoid calling setState() directly within an effect
  60 |   }, [storageKey, value]);
  61 |
  62 |   const update = (next: ViewMode) => {
  */