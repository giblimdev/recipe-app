/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-filters.tsx
tag :            ["component", "recipe", "filters", "url-state", "client", "client-safe"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Filtres de la page liste synchronisés avec les searchParams.
                 CLIENT-SAFE : aucun import Prisma runtime — itère sur
                 DIFFICULTIES / RECIPE_STATUSES / suggestions de
                 lib/constants.ts. Debounce 300 ms sur la recherche texte.

flow:            onChange → setParam → URLSearchParams modifié → router.push
                 → re-render serveur.

ecosystem:       Recipe = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-filters.tsx",
                   "@/lib/constants.ts",
                 ]
relatedFiles:    ["@/components/ui/input.tsx",
                  "@/components/ui/select.tsx",
                  "@/components/ui/button.tsx",
                  "@/lib/constants.ts"]
imports:         ["react",
                  "next/navigation",
                  "@/components/ui/input",
                  "@/components/ui/select",
                  "@/components/ui/button",
                  "@/lib/constants"]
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
  DIFFICULTIES,
  DIFFICULTY_META,
  RECIPE_CATEGORY_SUGGESTIONS,
  RECIPE_CUISINE_SUGGESTIONS,
  RECIPE_STATUSES,
  RECIPE_STATUS_META,
} from "@/lib/constants";

export type RecipeFiltersProps = { className?: string };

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
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher…"
          aria-label="Rechercher une recette"
        />

        <Select value={status} onValueChange={(v) => setParam("status", v === ALL ? null : v)}>
          <SelectTrigger aria-label="Filtrer par statut">
            <SelectValue placeholder="Tous les statuts" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Tous les statuts</SelectItem>
            {RECIPE_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>{RECIPE_STATUS_META[s].label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={difficulty} onValueChange={(v) => setParam("difficulty", v === ALL ? null : v)}>
          <SelectTrigger aria-label="Filtrer par difficulté">
            <SelectValue placeholder="Toutes les difficultés" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Toutes les difficultés</SelectItem>
            {DIFFICULTIES.map((d) => (
              <SelectItem key={d} value={d}>{DIFFICULTY_META[d].label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={category} onValueChange={(v) => setParam("category", v === ALL ? null : v)}>
          <SelectTrigger aria-label="Filtrer par catégorie">
            <SelectValue placeholder="Toutes les catégories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Toutes les catégories</SelectItem>
            {RECIPE_CATEGORY_SUGGESTIONS.map((v) => (
              <SelectItem key={v} value={v}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={cuisine} onValueChange={(v) => setParam("cuisine", v === ALL ? null : v)}>
          <SelectTrigger aria-label="Filtrer par cuisine">
            <SelectValue placeholder="Toutes les cuisines" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Toutes les cuisines</SelectItem>
            {RECIPE_CUISINE_SUGGESTIONS.map((v) => (
              <SelectItem key={v} value={v}>{v}</SelectItem>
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