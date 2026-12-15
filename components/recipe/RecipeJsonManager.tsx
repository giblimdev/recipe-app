/*
path :           components/recipe/RecipeJsonManager.tsx
tag :            ["recipe", "json", "import", "export", "manager", "client", "batch", "ai", "clipboard"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Modale d'export/import JSON des recettes — flow guidé en
                 3 étapes (aligné sur IngredientJsonImportDialog).
                 - ① Copier le référentiel pour IA : { instructions,
                   ingredients, units, difficulties, statuses,
                   existingCategories, sampleResponse } → presse-papier.
                 - ② Coller la réponse de l'IA (ou charger les recettes
                   existantes → pré-remplit le textarea).
                 - ③ Importer → toast résultat adapté + reset textarea +
                   fermeture du dialog via `onClose?.()`.

                 ⚠️ RÈGLE "TOUT OU RIEN" :
                   Si l'IA bloque à cause d'ingrédients manquants, elle
                   renvoie { recipes: [], missingIngredients: [...] }.
                   Le toast doit dire « Aucune recette importée — créez les
                   ingrédients puis relancez ».

                 Encart amber visible en cas de missingIngredients avec
                 bouton « Copier le JSON des ingrédients manquants ».

flow :           recipeBatchImportSchema.safeParse(JSON.parse(json)) →
                 importRecipesFromJsonAction(workspaceId, parsed) →
                 toast adapté + result (created/updated/skipped/
                 missingIngredients) → setJson("") → onImported() →
                 onClose?.() (ferme le dialog parent).
                 Copier réf : exportRecipeReferencesAction() → clipboard.
                 Charger recettes : recettes passées en prop (déjà chargées
                 par RecipesView).

ecosystem :      Recipe = [...]
relatedFiles :   ["@/lib/recipe/json-schema.ts", "@/lib/recipe/json-export.ts", "@/actions/recipe/actions.ts", "@/components/shared/JsonEditor.tsx"]
imports :        ["react", "sonner", "lucide-react", "@/components/shared/JsonEditor", "@/components/ui/button", "@/lib/recipe/json-schema", "@/lib/recipe/json-export", "@/actions/recipe/actions", "@/lib/recipe/types"]
exports :        ["RecipeJsonManager", "RecipeJsonManagerProps"]
useBy :          ["@/components/recipe/RecipesView.tsx"]

userStories :    ["*en tant qu'utilisateur je veux importer des recettes en masse via JSON",
                  "*en tant qu'utilisateur je veux copier le référentiel pour IA",
                  "*en tant qu'utilisateur je veux copier un JSON d'ingrédients manquants à créer",
                  "*en tant qu'utilisateur je veux un toast adapté quand aucune recette n'est importée (blocage IA)",
                  "*en tant qu'utilisateur je veux que le dialog se ferme après un import réussi"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useMemo, useState, useCallback } from "react";
import { toast } from "sonner";
import { Copy, Download, AlertTriangle } from "lucide-react";
import { JsonEditor } from "@/components/shared/JsonEditor";
import { Button } from "@/components/ui/button";
import { recipeBatchImportSchema } from "@/lib/recipe/json-schema";
import { exportRecipesToJson } from "@/lib/recipe/json-export";
import {
  exportRecipeReferencesAction,
  importRecipesFromJsonAction,
} from "@/actions/recipe/actions";
import type {
  ImportRecipeResult,
  MissingIngredientRef,
  RecipeRow,
} from "@/lib/recipe/types";

export type RecipeJsonManagerProps = {
  workspaceId: string;
  recipes: RecipeRow[];
  onImported: () => void;
  /** Appelé après un import réussi → permet au parent de fermer le dialog. */
  onClose?: () => void;
};

type ParsedState =
  | { kind: "empty" }
  | { kind: "invalid"; message: string }
  | { kind: "valid"; count: number; missingCount: number };

export function RecipeJsonManager({
  workspaceId,
  recipes,
  onImported,
  onClose,
}: RecipeJsonManagerProps) {
  const [json, setJson] = useState("");
  const [loadingExport, setLoadingExport] = useState(false);
  const [loadingRefs, setLoadingRefs] = useState(false);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<ImportRecipeResult | null>(null);

  const parsed = useMemo<ParsedState>(() => {
    if (!json.trim()) return { kind: "empty" };
    let raw: unknown;
    try {
      raw = JSON.parse(json);
    } catch {
      return { kind: "invalid", message: "JSON invalide (syntaxe)" };
    }
    const check = recipeBatchImportSchema.safeParse(raw);
    if (!check.success) {
      const first = check.error.issues[0];
      return {
        kind: "invalid",
        message: first?.message ?? "Structure JSON invalide",
      };
    }
    return {
      kind: "valid",
      count: check.data.recipes.length,
      missingCount: check.data.missingIngredients?.length ?? 0,
    };
  }, [json]);

  const handleLoadCurrent = useCallback(() => {
    setLoadingExport(true);
    try {
      const data = exportRecipesToJson(recipes);
      setJson(JSON.stringify(data, null, 2));
      toast.success(
        `${recipes.length} recette(s) chargée(s) dans l'éditeur.`,
      );
    } finally {
      setLoadingExport(false);
    }
  }, [recipes]);

  const handleCopyReferences = useCallback(async () => {
    setLoadingRefs(true);
    const res = await exportRecipeReferencesAction(workspaceId);
    setLoadingRefs(false);
    if (!res.success) {
      toast.error(res.error.message);
      return;
    }

    try {
      await navigator.clipboard.writeText(JSON.stringify(res.data, null, 2));
      toast.success(
        `Référentiel copié : ${res.data.ingredients.length} ingrédient(s), ` +
          `${res.data.units.length} unité(s), ${res.data.existingCategories.length} catégorie(s). ` +
          `Collez-le dans une IA avec vos instructions.`,
      );
    } catch {
      toast.error(
        "Impossible de copier dans le presse-papier. Autorisez l'accès ou utilisez Ctrl+C.",
      );
    }
  }, [workspaceId]);

  const handleImport = useCallback(async () => {
    if (parsed.kind !== "valid") return;
    setImporting(true);
    setResult(null);

    let raw: unknown;
    try {
      raw = JSON.parse(json);
    } catch {
      setImporting(false);
      toast.error("JSON invalide.");
      return;
    }

    const res = await importRecipesFromJsonAction(workspaceId, raw);
    setImporting(false);

    if (!res.success) {
      toast.error(res.error.message);
      return;
    }

    setResult(res.data);
    const { created, updated, skipped, missingIngredients } = res.data;

    // ── Toast adapté au cas ────────────────────────────────────────────
    // Cas 1 : toutes les recettes sont bloquées (IA n'a rien généré)
    if (
      created === 0 &&
      updated === 0 &&
      skipped === 0 &&
      missingIngredients.length > 0
    ) {
      toast.warning(
        `Aucune recette importée — ${missingIngredients.length} ingrédient(s) ` +
          `manquant(s) à créer d'abord. Utilisez « Copier le JSON » ci-dessous.`,
      );
    }
    // Cas 2 : import partiel (recettes OK + manquants signalés)
    else if (missingIngredients.length > 0) {
      toast.warning(
        `Import partiel : ${created} créée(s), ${updated} màj, ${skipped} ignorée(s). ` +
          `${missingIngredients.length} ingrédient(s) manquant(s) — créez-les puis relancez.`,
      );
    }
    // Cas 3 : import réussi sans manquant
    else {
      toast.success(
        `Import terminé : ${created} créée(s), ${updated} mise(s) à jour, ${skipped} ignorée(s).`,
      );
    }

    onImported();

    // ── Fermeture auto uniquement si rien à corriger ───────────────────
    // En cas de missingIngredients → on reste ouvert pour que l'utilisateur
    // puisse cliquer « Copier le JSON » et créer les ingrédients manquants.
    if (missingIngredients.length === 0) {
      setJson("");
      onClose?.();
    }
  }, [json, parsed, workspaceId, onImported, onClose]);

  const handleCopyMissing = useCallback(async () => {
    if (!result || result.missingIngredients.length === 0) return;
    const payload = {
      _note:
        "Ces ingrédients sont requis par vos recettes mais n'existent pas dans ce workspace. " +
        "Importez-les via l'onglet Ingrédients → Importer JSON.",
      ingredients: result.missingIngredients.map((m) => ({
        name: m.name,
        unitPrice: 0,
        defaultUnit: m.defaultUnit ?? null,
        categoryNames: [],
        allergenNames: [],
      })),
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      toast.success(
        `${result.missingIngredients.length} ingrédient(s) copié(s). ` +
          `Collez-le dans l'onglet Ingrédients → Importer JSON.`,
      );
    } catch {
      toast.error("Impossible de copier dans le presse-papier.");
    }
  }, [result]);

  const errorMessage = parsed.kind === "invalid" ? parsed.message : undefined;

  return (
    <div className="flex flex-col gap-4">
      {/* Flow guidé 3 étapes */}
      <ol className="flex flex-col gap-3 rounded-md border bg-muted/40 p-4 text-sm">
        <li className="flex items-start gap-3">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
            1
          </span>
          <div className="flex flex-1 flex-col gap-2">
            <span>
              <strong>Copiez le référentiel</strong> (ingrédients existants,
              unités, catégories, exemple) et donnez-le à une IA avec votre
              demande : « génère 5 recettes, utilise uniquement ces
              ingrédients ».
            </span>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <Button
                type="button"
                variant="outline"
                onClick={handleCopyReferences}
                disabled={loadingRefs}
                className="h-10 w-full sm:w-auto"
              >
                <Copy className="mr-2 h-4 w-4" />
                {loadingRefs ? "Copie…" : "Copier le référentiel pour IA"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleLoadCurrent}
                disabled={loadingExport}
                className="h-10 w-full sm:w-auto"
              >
                <Download className="mr-2 h-4 w-4" />
                {loadingExport
                  ? "Chargement…"
                  : `Charger les ${recipes.length} recettes existantes`}
              </Button>
            </div>
          </div>
        </li>

        <li className="flex items-start gap-3">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
            2
          </span>
          <div className="flex-1">
            <span>
              <strong>Collez la réponse de l&apos;IA</strong> dans le champ
              ci-dessous (Ctrl+V). Si l&apos;IA signale des ingrédients
              manquants, elle renverra <code className="text-xs">recipes: []</code>{" "}
              avec la liste <code className="text-xs">missingIngredients</code>{" "}
              — créez-les d&apos;abord, puis relancez l&apos;IA.
            </span>
          </div>
        </li>

        <li className="flex items-start gap-3">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
            3
          </span>
          <div className="flex-1">
            <span>
              <strong>Cliquez sur « Importer »</strong> en bas. Les
              ingrédients sont résolus par{" "}
              <code className="text-xs">ingredientId</code> puis par{" "}
              <code className="text-xs">name</code> (insensible à la casse).
            </span>
          </div>
        </li>
      </ol>

      {/* Éditeur JSON */}
      <JsonEditor
        value={json}
        onChange={setJson}
        filename="recipes.json"
        ariaLabel="Éditeur JSON des recettes"
        error={errorMessage}
      />

      {/* Statut validation */}
      <div className="text-xs">
        {parsed.kind === "empty" && (
          <span className="text-muted-foreground">
            En attente de JSON… (collez la réponse de l&apos;IA ou chargez
            vos recettes)
          </span>
        )}
        {parsed.kind === "invalid" && (
          <span className="text-destructive" role="alert">
            JSON invalide : {parsed.message}
          </span>
        )}
        {parsed.kind === "valid" && (
          <span
            className="text-emerald-600 dark:text-emerald-400"
            role="status"
          >
            JSON valide · {parsed.count} recette
            {parsed.count > 1 ? "s" : ""}
            {parsed.missingCount > 0 && (
              <>
                {" "}
                · {parsed.missingCount} ingrédient
                {parsed.missingCount > 1 ? "s" : ""} manquant
                {parsed.missingCount > 1 ? "s" : ""} signalé
                {parsed.missingCount > 1 ? "s" : ""}
              </>
            )}
          </span>
        )}
      </div>

      {/* Encart ingrédients manquants */}
      {result && result.missingIngredients.length > 0 && (
        <div className="flex flex-col gap-2 rounded-md border border-amber-500/50 bg-amber-50/50 p-4 dark:bg-amber-950/30">
          <div className="flex items-start gap-2">
            <AlertTriangle
              className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400"
              aria-hidden="true"
            />
            <div className="flex-1 text-sm">
              <p className="font-medium">
                {result.missingIngredients.length} ingrédient
                {result.missingIngredients.length > 1 ? "s" : ""} manquant
                {result.missingIngredients.length > 1 ? "s" : ""}
              </p>
              <p className="text-xs text-muted-foreground">
                Créez-les via l&apos;onglet Ingrédients, puis relancez
                l&apos;import des recettes.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={handleCopyMissing}
              className="h-9 shrink-0"
            >
              <Copy className="mr-2 h-3 w-3" />
              Copier le JSON
            </Button>
          </div>
          <ul className="ml-6 list-disc text-xs">
            {result.missingIngredients.map((m: MissingIngredientRef) => (
              <li key={m.name.toLowerCase()}>
                <span className="font-medium">{m.name}</span>
                {m.defaultUnit && (
                  <span className="text-muted-foreground">
                    {" "}
                    ({m.defaultUnit})
                  </span>
                )}
                {m.reason && (
                  <span className="text-muted-foreground"> — {m.reason}</span>
                )}
                {m.usedInSlugs.length > 0 && (
                  <span className="text-muted-foreground">
                    {" "}
                    — utilisé dans {m.usedInSlugs.length} recette
                    {m.usedInSlugs.length > 1 ? "s" : ""} (
                    {m.usedInSlugs.slice(0, 3).join(", ")}
                    {m.usedInSlugs.length > 3 ? ", …" : ""})
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Encart erreurs (hors ingrédients manquants) */}
      {result && result.errors.length > 0 && (
        <details className="rounded-md border p-3 text-xs">
          <summary className="cursor-pointer font-medium">
            {result.errors.length} erreur
            {result.errors.length > 1 ? "s" : ""} détaillée
            {result.errors.length > 1 ? "s" : ""}
          </summary>
          <ul className="mt-2 list-disc pl-5 text-destructive">
            {result.errors.map((err, i) => (
              <li key={i}>
                Ligne {err.index + 1}
                {err.slug ? ` (${err.slug})` : ""} : {err.message}
              </li>
            ))}
          </ul>
        </details>
      )}

      {/* Footer actions */}
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          onClick={handleImport}
          disabled={parsed.kind !== "valid" || importing}
          aria-busy={importing}
          className="h-11"
        >
          {importing ? "Import…" : "Importer"}
        </Button>
      </div>
    </div>
  );
}