/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredients-json-editor.tsx
tag :            ["component", "recipe", "ingredient", "json", "editor", "client"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Éditeur JSON des ingrédients d'une recette. Affiche le
                 tableau `ingredients` du formulaire dans un textarea
                 monospace ÉDITABLE et COPIABLE, avec 4 actions :
                 - Recharger : relit la valeur courante du formulaire
                 - Formater  : réindente le JSON local
                 - Copier    : copie dans le presse-papiers
                 - Appliquer : valide via recipeIngredientsArraySchema et
                   propage au formulaire via onApply.
                 Les items avec `id` seront UPDATE côté service, ceux sans
                 `id` seront CREATE.
                 Auto-sync depuis le formulaire quand la prop `ingredients`
                 change ET que l'utilisateur n'a pas édité le textarea.
                 Utilise le pattern React "adjusting state during render"
                 (comparaison ingredients vs prevIngredients en state) au
                 lieu d'un useEffect — sinon React lève "Calling setState
                 synchronously within an effect can trigger cascading renders".

flow:            prop ingredients (watch("ingredients")) → détection de
                 changement par comparaison avec prevIngredients (state) →
                 si !isDirty : sync jsonValue pendant le rendu →
                 édition locale → Appliquer → safeParse → onApply →
                 setValue dans le parent.

ecosystem:       Recipe = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredients-json-editor.tsx",
                   "@/lib/validations/recipe.ts",
                 ]
relatedFiles:    ["@/lib/validations/recipe.ts",
                  "@/components/ui/button",
                  "@/components/ui/textarea",
                  "@/components/ui/label"]
imports:         ["react", "lucide-react", "sonner",
                  "@/components/ui/button", "@/components/ui/textarea",
                  "@/components/ui/label", "@/lib/utils",
                  "@/lib/validations/recipe"]
exports:         ["IngredientsJsonEditor"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx"]

userStories:     ["*en tant qu'utilisateur je veux éditer en bulk le JSON des ingrédients de ma recette",
                  "*en tant qu'utilisateur je veux copier le JSON des ingrédients",
                  "*en tant qu'utilisateur je veux que les ingrédients existants soient mis à jour et pas recréés"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import { useState } from "react";
import {
  AlertCircle,
  Braces,
  Check,
  CheckCircle2,
  Copy,
  RotateCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  recipeIngredientsArraySchema,
  type RecipeIngredientOutput,
} from "@/lib/validations/recipe";

/** Référence stable pour éviter de recréer un [] à chaque render. */
const EMPTY_ARRAY: never[] = [];

type IngredientsJsonEditorProps = {
  ingredients: unknown[] | undefined;
  onApply: (next: RecipeIngredientOutput[]) => void;
  disabled?: boolean;
};

function stringify(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

export function IngredientsJsonEditor({
  ingredients,
  onApply,
  disabled = false,
}: IngredientsJsonEditorProps) {
  const safeIngredients: unknown[] = Array.isArray(ingredients)
    ? ingredients
    : EMPTY_ARRAY;

  // ── État : valeur courante du textarea, prop précédente (pour détecter
  // les changements externes), et flag "édité par l'utilisateur".
  const [jsonValue, setJsonValue] = useState<string>(() =>
    stringify(safeIngredients),
  );
  const [prevIngredients, setPrevIngredients] = useState<unknown[] | undefined>(
    ingredients,
  );
  const [isDirty, setIsDirty] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── "Adjusting state during render" (React docs) : si la prop change,
  // on met à jour prevIngredients pour ne pas reboucler, et on resynchronise
  // jsonValue SEULEMENT si l'utilisateur n'a pas édité le textarea.
  // Aucun useEffect → pas d'avertissement React.
  if (ingredients !== prevIngredients) {
    setPrevIngredients(ingredients);
    if (!isDirty) {
      setJsonValue(stringify(safeIngredients));
    }
  }

  const withIdCount = safeIngredients.filter(
    (i) =>
      typeof i === "object" &&
      i !== null &&
      "id" in i &&
      typeof (i as { id?: unknown }).id === "string" &&
      (i as { id?: string }).id!.length > 0,
  ).length;
  const withoutIdCount = safeIngredients.length - withIdCount;

  function handleFormat() {
    try {
      const parsed = JSON.parse(jsonValue);
      setJsonValue(stringify(parsed));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "JSON invalide");
    }
  }

  function handleRefresh() {
    setJsonValue(stringify(safeIngredients));
    setError(null);
    setIsDirty(false);
  }

  function handleApply() {
    setError(null);
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonValue);
    } catch (e) {
      setError(e instanceof Error ? e.message : "JSON invalide");
      return;
    }
    const result = recipeIngredientsArraySchema.safeParse(parsed);
    if (!result.success) {
      const first = result.error.issues[0];
      setError(
        first
          ? `[${first.path.map(String).join(".")}] ${first.message}`
          : "JSON invalide",
      );
      return;
    }
    onApply(result.data);
    setIsDirty(false);
    toast.success(
      `${result.data.length} ingrédient${result.data.length > 1 ? "s" : ""} synchronisé${result.data.length > 1 ? "s" : ""}`,
    );
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(jsonValue);
      setCopied(true);
      toast.success("JSON copié");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Impossible de copier");
    }
  }

  return (
    <section className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <Label htmlFor="ingredients-json" className="text-sm">
            JSON des ingrédients
          </Label>
          <p className="mt-1 max-w-xl text-xs text-muted-foreground">
            Éditez directement le JSON, copiez-le, ou rechargez-le depuis le
            formulaire. Les items avec{" "}
            <code className="rounded bg-muted px-1 py-0.5">id</code> seront mis
            à jour, ceux sans{" "}
            <code className="rounded bg-muted px-1 py-0.5">id</code> créés.
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={disabled}
            className="gap-1.5"
          >
            <RotateCw className="h-3.5 w-3.5" />
            Recharger
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleFormat}
            disabled={disabled}
            className="gap-1.5"
          >
            <Braces className="h-3.5 w-3.5" />
            Formater
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            disabled={disabled}
            className="gap-1.5"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            Copier
          </Button>
        </div>
      </div>

      <Textarea
        id="ingredients-json"
        value={jsonValue}
        onChange={(e) => {
          setJsonValue(e.target.value);
          setIsDirty(true);
          setError(null);
        }}
        rows={14}
        spellCheck={false}
        disabled={disabled}
        className={cn("font-mono text-xs", error && "border-destructive")}
        aria-invalid={error ? true : undefined}
      />

      {error && (
        <p
          role="alert"
          className="flex items-center gap-1 text-xs text-destructive"
        >
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
        <p className="text-xs text-muted-foreground tabular-nums">
          {safeIngredients.length} élément
          {safeIngredients.length > 1 ? "s" : ""}
          {safeIngredients.length > 0 && (
            <>
              {" "}
              · {withIdCount} existant{withIdCount > 1 ? "s" : ""} ·{" "}
              {withoutIdCount} nouveau{withoutIdCount > 1 ? "x" : ""}
            </>
          )}
        </p>
        <Button
          type="button"
          onClick={handleApply}
          disabled={disabled || !isDirty}
          className="gap-1.5"
        >
          <CheckCircle2 className="h-4 w-4" />
          Appliquer au formulaire
        </Button>
      </div>
    </section>
  );
}
