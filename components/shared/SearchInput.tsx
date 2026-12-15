/*
path :           components/shared/SearchInput.tsx
tag :            ["ui", "shared", "search", "debounce", "a11y"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Champ de recherche debouncé (300 ms par défaut), avec icône
                 Lucide Search, bouton X pour effacer, inputMode="search".
                 Pleine largeur mobile, largeur fixe sm: desktop.

flow :           onChange → debounce → props.onValueChange.
                 useEffect sync quand props.value change (mode contrôlé).

ecosystem :      SharedUI = [ ... tableau complet ]
relatedFiles :   ["@/components/shared/EmptyState.tsx"]
imports :        ["react", "lucide-react", "@/components/ui/input", "@/components/ui/button"]
exports :        ["SearchInput", "SearchInputProps"]
useBy :          ["@/components/allergen/AllergenList.tsx", "@/components/ingredient/IngredientList.tsx", "@/components/recipe/RecipeList.tsx"]

userStories :    ["*en tant qu'utilisateur je veux rechercher rapidement dans une liste"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";
// "use client" requis : état local, debounce, référence à window.

import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export type SearchInputProps = {
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  debounceMs?: number;
  className?: string;
  ariaLabel?: string;
};

export function SearchInput({
  value,
  onValueChange,
  placeholder = "Rechercher…",
  debounceMs = 300,
  className,
  ariaLabel,
}: SearchInputProps) {
  const [local, setLocal] = useState(value);

  useEffect(() => {
    setLocal(value);
  }, [value]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (local !== value) onValueChange(local);
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [local, value, onValueChange, debounceMs]);

  return (
    <div className={`relative w-full sm:w-64 ${className ?? ""}`}>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        type="search"
        inputMode="search"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder}
        className="h-11 pl-9 pr-11"
      />
      {local && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => {
            setLocal("");
            onValueChange("");
          }}
          aria-label="Effacer la recherche"
          className="absolute right-0 top-1/2 h-11 w-11 -translate-y-1/2"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}

/*
Error: Error: Calling setState synchronously within an effect can trigger cascading renders

Effects are intended to synchronize state between React and external systems such as manually updating the DOM, state management libraries, or other platform APIs. In general, the body of an effect should do one or both of the following:
* Update external systems with the latest state from React.
* Subscribe for updates from some external system, calling setState in a callback function when external state changes.

Calling setState synchronously within an effect body causes cascading renders that can hurt performance, and is not recommended. (https://react.dev/learn/you-might-not-need-an-effect).

C:\Users\jpheu\OneDrive - jean-philippe Heurteux\Bureau\recipe-app-v0\components\shared\SearchInput.tsx:56:5
  54 |
  55 |   useEffect(() => {
> 56 |     setLocal(value);
     |     ^^^^^^^^ Avoid calling setState() directly within an effect
  57 |   }, [value]);
  58 |
  59 |   useEffect(() => {
   */