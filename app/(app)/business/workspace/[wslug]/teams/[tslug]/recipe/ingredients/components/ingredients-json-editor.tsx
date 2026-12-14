/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/components/ingredients-json-editor.tsx
tag :            ["component", "ingredient", "json", "editor", "client", "bulk"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Éditeur JSON bulk du référentiel global des ingrédients
                 (modèle Prisma Ingredient). Affiche le JSON des ingrédients
                 dans un textarea monospace ÉDITABLE + COPIABLE, avec
                 bouton Replier/Déplier et actions Recharger / Formater /
                 Copier / Appliquer.
                 Les items avec `id` seront UPDATE, ceux sans `id` seront
                 upsert par name (findFirst → update, sinon create).
                 Sur succès : toast + router.refresh() pour mettre à jour
                 la table côté serveur.

flow:            initialIngredients (props, converties depuis Prisma avec
                 allergens/categories → allergenIds/categoryIds) → JSON
                 éditable → Appliquer → JSON.parse → upsertIngredientsAction
                 → succès : router.refresh() + isDirty=false ;
                 échec : setError.

ecosystem:       Ingredient = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/components/ingredients-json-editor.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts",
                   "@/lib/validations/ingredient.ts",
                 ]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts",
                  "@/lib/validations/ingredient.ts",
                  "@/components/ui/button",
                  "@/components/ui/textarea"]
imports:         ["react", "next/navigation", "lucide-react", "sonner",
                  "@/components/ui/button", "@/components/ui/textarea",
                  "@/lib/utils",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo"]
exports:         ["IngredientsJsonEditor", "IngredientJson"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux éditer en bulk le JSON du référentiel d'ingrédients",
                  "*en tant qu'utilisateur je veux copier le JSON des ingrédients pour le réutiliser",
                  "*en tant qu'utilisateur je veux que les ingrédients existants (avec id) soient mis à jour et les nouveaux créés"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Braces,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  RotateCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { upsertIngredientsAction } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo";

export type IngredientJson = {
  id?: string;
  name: string;
  description?: string;
  imageUrl?: string;
  defaultUnit?: string;
  unitPrice: number;
  displayOrder?: number;
  allergenIds: string[];
  categoryIds: string[];
};

type IngredientsJsonEditorProps = {
  initialIngredients: IngredientJson[];
};

function stringify(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

export function IngredientsJsonEditor({
  initialIngredients,
}: IngredientsJsonEditorProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [jsonValue, setJsonValue] = useState<string>(() =>
    stringify(initialIngredients),
  );
  const [prevInitial, setPrevInitial] =
    useState<IngredientJson[]>(initialIngredients);
  const [isDirty, setIsDirty] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Adjust state during render : si la prop change (après router.refresh()
  // par exemple), on resync le textarea si l'utilisateur n'a pas édité.
  if (initialIngredients !== prevInitial) {
    setPrevInitial(initialIngredients);
    if (!isDirty) {
      setJsonValue(stringify(initialIngredients));
    }
  }

  const withIdCount = initialIngredients.filter((i) => i.id).length;
  const withoutIdCount = initialIngredients.length - withIdCount;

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
    setJsonValue(stringify(initialIngredients));
    setError(null);
    setIsDirty(false);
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

  function handleApply() {
    setError(null);
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonValue);
    } catch (e) {
      setError(e instanceof Error ? e.message : "JSON invalide");
      return;
    }
    startTransition(async () => {
      const result = await upsertIngredientsAction(parsed);
      if (!result.success) {
        setError(result.error);
        return;
      }
      setIsDirty(false);
      toast.success(
        `${result.data.created} créé${result.data.created > 1 ? "s" : ""} · ${result.data.updated} mis à jour`,
      );
      router.refresh();
    });
  }

  return (
    <section className="rounded-xl border bg-card shadow-sm">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        aria-controls="ingredients-json-panel"
        className={cn(
          "flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-muted/30",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        )}
      >
        <span className="inline-flex items-center gap-2 text-sm font-semibold">
          <Braces className="h-4 w-4 text-muted-foreground" />
          Éditeur JSON
          <span className="text-xs font-normal text-muted-foreground">
            ({initialIngredients.length} élément
            {initialIngredients.length > 1 ? "s" : ""})
          </span>
        </span>
        {isOpen ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        )}
      </button>

      {isOpen && (
        <div
          id="ingredients-json-panel"
          className="flex flex-col gap-3 border-t p-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="max-w-xl space-y-1 text-xs text-muted-foreground">
              <p>Éditez directement le JSON, copiez-le ou rechargez-le.</p>
              <ul className="list-disc space-y-0.5 pl-4">
                <li>
                  Avec{" "}
                  <code className="rounded bg-muted px-1 py-0.5 font-mono">
                    id
                  </code>{" "}
                  : mise à jour de l’élément existant.
                </li>
                <li>
                  Sans{" "}
                  <code className="rounded bg-muted px-1 py-0.5 font-mono">
                    id
                  </code>{" "}
                  : création, ou mise à jour si un ingrédient porte déjà ce nom.
                </li>
              </ul>
            </div>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleRefresh}
                disabled={isPending}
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
                disabled={isPending}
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
                disabled={isPending}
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
            value={jsonValue}
            onChange={(e) => {
              setJsonValue(e.target.value);
              setIsDirty(true);
              setError(null);
            }}
            rows={16}
            spellCheck={false}
            disabled={isPending}
            className={cn("font-mono text-xs", error && "border-destructive")}
            aria-invalid={error ? true : undefined}
            aria-label="JSON des ingrédients"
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

          <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
            <p className="text-xs text-muted-foreground tabular-nums">
              {initialIngredients.length} élément
              {initialIngredients.length > 1 ? "s" : ""}
              {initialIngredients.length > 0 && (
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
              disabled={isPending || !isDirty}
              className="gap-1.5"
            >
              <CheckCircle2 className="h-4 w-4" />
              {isPending ? "Enregistrement…" : "Appliquer"}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
