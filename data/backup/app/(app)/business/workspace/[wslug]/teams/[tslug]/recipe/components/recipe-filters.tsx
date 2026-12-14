/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-filters.tsx
tag :            ["component", "recipe", "filters", "url-state", "client"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Filtres de la page liste (recherche, catégorie, cuisine,
                 difficulté, statut) synchronisés avec les searchParams. Chaque
                 changement réinitialise page à 1. Debounce 300 ms sur la
                 recherche texte pour éviter un push à chaque frappe. Affiche
                 un bouton « Réinitialiser » quand au moins un filtre est actif.

flow:            onChange → setParam(key, value) → URLSearchParams modifié →
                 router.push(pathname?params) → re-render serveur. Aucune
                 requête réseau côté client.

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["next/navigation",
                  "@/components/ui/input.tsx",
                  "@/components/ui/select.tsx",
                  "@/components/ui/button.tsx",
                  "@/lib/constants.ts",
                  "@/lib/generated/prisma/client"]
imports:         ["react",
                  "next/navigation",
                  "@/components/ui/input",
                  "@/components/ui/select",
                  "@/components/ui/button",
                  "@/lib/constants",
                  "@/lib/generated/prisma/client"]
exports:         ["RecipeFilters", "RecipeFiltersProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux filtrer mes recettes et partager l'URL filtrée"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DIFFICULTY_META,
  RECIPE_CATEGORY_SUGGESTIONS,
  RECIPE_CUISINE_SUGGESTIONS,
  RECIPE_STATUS_META,
} from "@/lib/constants";
import { Difficulty, RecipeStatus } from "@/lib/generated/prisma/client";

export type RecipeFiltersProps = {
  className?: string;
};

const ALL = "__all__";

export function RecipeFilters({ className }: RecipeFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const initialRender = useRef(true);

  const setParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== ALL) params.set(key, value);
    else params.delete(key);
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  // Debounced search
  useEffect(() => {
    if (initialRender.current) {
      initialRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      setParam("search", search.trim() || null);
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const active =
    searchParams.get("search") ||
    searchParams.get("status") ||
    searchParams.get("difficulty") ||
    searchParams.get("category") ||
    searchParams.get("cuisine");

  const reset = () => {
    setSearch("");
    router.push(pathname);
  };

  const status = searchParams.get("status") ?? ALL;
  const difficulty = searchParams.get("difficulty") ?? ALL;
  const category = searchParams.get("category") ?? ALL;
  const cuisine = searchParams.get("cuisine") ?? ALL;

  return (
    <div className={className}>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Rechercher…"
          aria-label="Rechercher une recette"
        />

        <Select
          value={status}
          onValueChange={(value) =>
            setParam("status", value === ALL ? null : value)
          }
        >
          <SelectTrigger aria-label="Filtrer par statut">
            <SelectValue placeholder="Tous les statuts" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Tous les statuts</SelectItem>
            {Object.values(RecipeStatus).map((s) => (
              <SelectItem key={s} value={s}>
                {RECIPE_STATUS_META[s].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={difficulty}
          onValueChange={(value) =>
            setParam("difficulty", value === ALL ? null : value)
          }
        >
          <SelectTrigger aria-label="Filtrer par difficulté">
            <SelectValue placeholder="Toutes les difficultés" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Toutes les difficultés</SelectItem>
            {Object.values(Difficulty).map((d) => (
              <SelectItem key={d} value={d}>
                {DIFFICULTY_META[d].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={category}
          onValueChange={(value) =>
            setParam("category", value === ALL ? null : value)
          }
        >
          <SelectTrigger aria-label="Filtrer par catégorie">
            <SelectValue placeholder="Toutes les catégories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Toutes les catégories</SelectItem>
            {RECIPE_CATEGORY_SUGGESTIONS.map((value) => (
              <SelectItem key={value} value={value}>
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={cuisine}
          onValueChange={(value) =>
            setParam("cuisine", value === ALL ? null : value)
          }
        >
          <SelectTrigger aria-label="Filtrer par cuisine">
            <SelectValue placeholder="Toutes les cuisines" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Toutes les cuisines</SelectItem>
            {RECIPE_CUISINE_SUGGESTIONS.map((value) => (
              <SelectItem key={value} value={value}>
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {active && (
        <div className="mt-2 flex justify-end">
          <Button type="button" variant="ghost" size="sm" onClick={reset}>
            Réinitialiser les filtres
          </Button>
        </div>
      )}
    </div>
  );
}
