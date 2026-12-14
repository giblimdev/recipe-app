/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-linker.tsx
tag :            ["component", "ingredient", "recipe", "linker", "client", "autocomplete", "upsert"]
projectId:       <UltimateBaseApp>
type :           component
generic:         false

role:            Contrôle client de rattachement / détachement d'un
                 RecipeIngredient à un Ingredient du référentiel.
                 Affiche le nom courant + badge (référencé / libre), un
                 bouton « Rattacher » ou « Changer » qui ouvre un
                 autocomplete (searchIngredientsAction, débounce 250ms),
                 et un bouton « Détacher » si l'ingrédient est lié.
                 Si la recherche ne renvoie aucun résultat, propose
                 « Créer "<nom>" » qui appelle upsertIngredientQuickAction
                 puis rattache immédiatement.
                 La persistance est déléguée à linkRecipeIngredientAction
                 (le composant ne touche jamais la DB directement).
flow:            click Rattacher/Changer → panel → query (debounce) →
                 options → select → linkRecipeIngredientAction →
                 router.refresh() + onChange optionnel.
                 Aucun résultat → bouton Créer → upsertIngredientQuickAction
                 → linkRecipeIngredientAction → toast.
ecosystem:       Recipe = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-linker.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-ingredients-linker.tsx",
                 ]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient-link.ts"]
imports:         ["react", "next/navigation", "lucide-react",
                  "@/components/ui/button", "@/components/ui/input",
                  "@/components/ui/badge", "@/lib/utils",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient-link",
                  "sonner"]
exports:         ["IngredientLinker", "IngredientLinkerProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-ingredients-linker.tsx"]

userStories:     ["*en tant qu'utilisateur je veux rattacher un ingrédient libre à un ingrédient du référentiel",
                  "*en tant qu'utilisateur je veux détacher un ingrédient référencé pour le rendre libre",
                  "*en tant qu'utilisateur je veux créer un ingrédient référentiel à la volée"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Link2,
  Loader2,
  Plus,
  Search,
  Unlink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { searchIngredientsAction } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo";
import {
  linkRecipeIngredientAction,
  upsertIngredientQuickAction,
} from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient-link";

type Option = {
  id: string;
  name: string;
  defaultUnit: string | null;
  unitPrice: number;
};

export type IngredientLinkerProps = {
  recipeIngredientId: string;
  currentName: string;
  currentIngredientId: string | null;
  className?: string;
  disabled?: boolean;
  /** Notifie le parent du nouveau nom / id après succès. */
  onChange?: (next: { ingredientId: string | null; name: string }) => void;
};

export function IngredientLinker({
  recipeIngredientId,
  currentName,
  currentIngredientId,
  className,
  disabled,
  onChange,
}: IngredientLinkerProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [options, setOptions] = React.useState<Option[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [linkedId, setLinkedId] = React.useState<string | null>(
    currentIngredientId,
  );
  const [displayName, setDisplayName] = React.useState(currentName);

  // Debounce recherche
  React.useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const results = await searchIngredientsAction(query, 15);
        if (!cancelled) setOptions(results);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [query, open]);

  const isLinked = linkedId !== null;

  const persist = async (
    ingredientId: string | null,
    syncName = true,
  ): Promise<boolean> => {
    setPending(true);
    try {
      const result = await linkRecipeIngredientAction({
        recipeIngredientId,
        ingredientId,
        syncName,
      });
      if (!result.ok) {
        toast.error(result.error);
        return false;
      }
      setLinkedId(result.ingredientId);
      setDisplayName(result.name);
      onChange?.({ ingredientId: result.ingredientId, name: result.name });
      router.refresh();
      return true;
    } finally {
      setPending(false);
    }
  };

  const handleSelect = async (opt: Option) => {
    const ok = await persist(opt.id, true);
    if (ok) {
      toast.success(`Rattaché à « ${opt.name} »`);
      setOpen(false);
      setQuery("");
    }
  };

  const handleUnlink = async () => {
    const ok = await persist(null, false);
    if (ok) {
      toast.success("Ingrédient détaché");
    }
  };

  const handleCreate = async () => {
    const name = query.trim();
    if (!name) return;
    setPending(true);
    try {
      const created = await upsertIngredientQuickAction({ name });
      if (!created.ok) {
        toast.error(created.error);
        return;
      }
      const ok = await persist(created.id, true);
      if (ok) {
        toast.success(`« ${created.name} » créé et rattaché`);
        setOpen(false);
        setQuery("");
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="truncate text-sm font-medium">{displayName}</span>
        {isLinked ? (
          <Badge variant="secondary" className="text-[10px]">
            🔗 référencé
          </Badge>
        ) : (
          <Badge variant="outline" className="text-[10px]">
            libre
          </Badge>
        )}

        <div className="ml-auto flex shrink-0 gap-1">
          {isLinked ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={handleUnlink}
              disabled={pending || disabled}
              className="hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-300"
            >
              <Unlink className="h-3.5 w-3.5" aria-hidden />
              Détacher
            </Button>
          ) : null}
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setOpen((o) => !o)}
            disabled={pending || disabled}
          >
            <Link2 className="h-3.5 w-3.5" aria-hidden />
            {isLinked ? "Changer" : "Rattacher"}
          </Button>
        </div>
      </div>

      {open && (
        <div className="rounded-md border bg-card p-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un ingrédient…"
              className="pl-8"
              autoFocus
              disabled={pending}
            />
          </div>

          {loading ? (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
              Recherche…
            </p>
          ) : options.length > 0 ? (
            <ul className="mt-2 max-h-56 overflow-y-auto rounded">
              {options.map((o) => (
                <li key={o.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(o)}
                    disabled={pending}
                    className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-sm hover:bg-muted disabled:opacity-50"
                  >
                    <span className="truncate">
                      {o.name}
                      {o.defaultUnit ? (
                        <span className="ml-1 text-xs text-muted-foreground">
                          ({o.defaultUnit})
                        </span>
                      ) : null}
                    </span>
                    {o.id === linkedId ? (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                        aria-hidden
                      />
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
          ) : query.trim() ? (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">
                Aucun résultat pour « {query.trim()} ».
              </p>
              <Button
                type="button"
                size="sm"
                onClick={handleCreate}
                disabled={pending}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden />
                Créer « {query.trim()} »
              </Button>
            </div>
          ) : (
            <p className="mt-2 text-xs text-muted-foreground">
              Tape un nom pour rechercher ou créer un ingrédient.
            </p>
          )}
        </div>
      )}
    </div>
  );
}