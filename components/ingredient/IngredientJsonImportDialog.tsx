/*
path :           components/ingredient/IngredientJsonImportDialog.tsx
tag :            ["ingredient", "json", "import", "dialog", "client", "bulk", "batch", "ai", "clipboard"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Modale d'import JSON en masse. UX simplifiée : 2 boutons
                 au lieu de 4, avec un flow guidé en 3 étapes affiché.
                 - Format accepté : tableau d'ingrédients OU objet batch
                   { allergens?, categories?, ingredients? }.
                 - Bouton 1 « Copier le référentiel pour IA » : copie dans
                   le presse-papier un JSON { instructions, allergens,
                   categories, units } (allergènes + catégories + UNIT_VALUES
                   + consigne) à fournir à une IA pour qu'elle génère des
                   ingrédients avec les bons IDs/unités.
                 - Bouton 2 « Charger mes ingrédients existants » : export
                   les ingrédients du workspace en JSON dans le textarea
                   (round-trip édition / template).
                 - Validation live via ingredientBatchImportSchema (useMemo).
                 - Toast résultat par section (allergènes / catégories /
                   ingrédients). onImported → IngredientsView fait refresh.

                 ⚠️ Boutons supprimés (UX) :
                   - « Coller » → doublon de Ctrl+V, retiré
                   - « Référentiels (pour IA) » → doublon de « Copier réf. IA »
                     (même contenu, juste textarea vs presse-papier)

flow :           ingredientBatchImportSchema.safeParse(JSON.parse(json)) →
                 importIngredientsBatchAction(workspaceId, parsed) → toast
                 par section + onImported.
                 Copier réf : exportIngredientReferencesAction() + UNIT_VALUES
                 → navigator.clipboard.writeText → toast.
                 Charger ingrédients : exportIngredientsAction(workspaceId) →
                 remplit le textarea.

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/components/shared/JsonEditor.tsx", "@/lib/ingredient/schemas.ts", "@/actions/ingredient/actions.ts"]
imports :        ["react", "sonner", "lucide-react", "@/components/shared/JsonEditor", "@/components/ui/button", "@/components/ui/dialog", "@/lib/ingredient/schemas", "@/actions/ingredient/actions"]
exports :        ["IngredientJsonImportDialog", "IngredientJsonImportDialogProps"]
useBy :          ["@/components/ingredient/IngredientsView.tsx"]

userStories :    ["*en tant qu'utilisateur je veux comprendre les boutons et le flow d'import sans deviner",
                  "*en tant qu'utilisateur je veux copier le référentiel pour IA en 1 clic",
                  "*en tant qu'utilisateur je veux charger mes ingrédients existants pour les éditer",
                  "*en tant qu'utilisateur je veux importer allergènes + catégories + ingrédients ensemble"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useMemo, useState, useCallback } from "react";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
import { JsonEditor } from "@/components/shared/JsonEditor";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ingredientBatchImportSchema,
  UNIT_VALUES,
} from "@/lib/ingredient/schemas";
import {
  exportIngredientsAction,
  exportIngredientReferencesAction,
  importIngredientsBatchAction,
} from "@/actions/ingredient/actions";
import type {
  IngredientBatchImportResult,
  IngredientImportResult,
} from "@/lib/ingredient/types";

export type IngredientJsonImportDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: string;
  onImported?: () => void;
};

type ParsedState =
  | { kind: "empty" }
  | { kind: "invalid"; message: string }
  | {
      kind: "valid";
      allergens: number;
      categories: number;
      ingredients: number;
    };

function summarizeSection(label: string, r: IngredientImportResult): string {
  return `${label} : ${r.created} créé(s), ${r.updated} mis à jour, ${r.unchanged} inchangé(s)`;
}

export function IngredientJsonImportDialog({
  open,
  onOpenChange,
  workspaceId,
  onImported,
}: IngredientJsonImportDialogProps) {
  const [json, setJson] = useState("");
  const [loadingExport, setLoadingExport] = useState(false);
  const [copyingRefs, setCopyingRefs] = useState(false);
  const [importing, setImporting] = useState(false);

  const parsed = useMemo<ParsedState>(() => {
    if (!json.trim()) return { kind: "empty" };
    let raw: unknown;
    try {
      raw = JSON.parse(json);
    } catch {
      return { kind: "invalid", message: "JSON invalide (syntaxe)" };
    }
    const result = ingredientBatchImportSchema.safeParse(raw);
    if (!result.success) {
      const first = result.error.issues[0];
      return {
        kind: "invalid",
        message: first?.message ?? "Structure JSON invalide",
      };
    }
    const data = result.data;
    return {
      kind: "valid",
      allergens: data.allergens?.length ?? 0,
      categories: data.categories?.length ?? 0,
      ingredients: data.ingredients?.length ?? 0,
    };
  }, [json]);

  const handleCopyReferences = useCallback(async () => {
    setCopyingRefs(true);
    const result = await exportIngredientReferencesAction();
    setCopyingRefs(false);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    // Enrichit avec UNIT_VALUES + instructions → l'IA n'a plus qu'à suivre
    // les consignes et n'invente pas de valeurs invalides.
    const payload = {
      instructions:
        "Utilise UNIQUEMENT les noms ou IDs ci-dessous pour categoryNames/allergenNames/categoryIds/allergenIds, " +
        "et UNIQUEMENT les valeurs de `units` pour `defaultUnit`. " +
        "Réponds par un objet { allergens?, categories?, ingredients? } valide selon ce format.",
      allergens: result.data.allergens,
      categories: result.data.categories,
      units: [...UNIT_VALUES],
    };

    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      toast.success(
        `Copié dans le presse-papier : ${result.data.allergens.length} allergène(s), ` +
          `${result.data.categories.length} catégorie(s), ${UNIT_VALUES.length} unité(s). ` +
          `Collez-le dans une IA avec vos instructions, puis collez sa réponse ci-dessous.`,
      );
    } catch {
      toast.error(
        "Impossible de copier dans le presse-papier. Autorisez l'accès ou utilisez Ctrl+C.",
      );
    }
  }, []);

  const handleLoadCurrent = useCallback(async () => {
    setLoadingExport(true);
    const result = await exportIngredientsAction(workspaceId);
    setLoadingExport(false);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }
    setJson(JSON.stringify({ ingredients: result.data }, null, 2));
    toast.success(
      `${result.data.length} ingrédient(s) chargé(s) dans l'éditeur ci-dessous.`,
    );
  }, [workspaceId]);

  const handleImport = useCallback(async () => {
    if (parsed.kind !== "valid") return;
    setImporting(true);
    let raw: unknown;
    try {
      raw = JSON.parse(json);
    } catch {
      setImporting(false);
      toast.error("JSON invalide");
      return;
    }
    const result = await importIngredientsBatchAction(workspaceId, raw);
    setImporting(false);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    const data: IngredientBatchImportResult = result.data;
    const parts: string[] = [];
    if (data.allergens)
      parts.push(summarizeSection("Allergènes", data.allergens));
    if (data.categories)
      parts.push(summarizeSection("Catégories", data.categories));
    if (data.ingredients)
      parts.push(summarizeSection("Ingrédients", data.ingredients));

    toast.success(
      parts.length > 0
        ? `Import terminé — ${parts.join(" · ")}`
        : "Import terminé.",
    );
    setJson("");
    onImported?.();
    onOpenChange(false);
  }, [json, parsed, workspaceId, onImported, onOpenChange]);

  const errorMessage = parsed.kind === "invalid" ? parsed.message : undefined;
  const totalCount =
    parsed.kind === "valid"
      ? parsed.allergens + parsed.categories + parsed.ingredients
      : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Importer des ingrédients (JSON)</DialogTitle>
          <DialogDescription>
            Suivez les 3 étapes ci-dessous, ou collez directement un JSON que
            vous avez déjà préparé.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          {/* Flow guidé */}
          <ol className="flex flex-col gap-3 rounded-md border bg-muted/40 p-4 text-sm">
            <li className="flex items-start gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                1
              </span>
              <div className="flex flex-1 flex-col gap-2">
                <span>
                  <strong>Copiez le référentiel</strong> (allergènes,
                  catégories, unités) et donnez-le à une IA avec votre
                  demande : « génère 5 ingrédients pour une pâte à crêpes,
                  utilise uniquement ces noms/IDs ».
                </span>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCopyReferences}
                  disabled={copyingRefs}
                  className="h-10 w-full sm:w-auto"
                >
                  <Copy className="mr-2 h-4 w-4" />
                  {copyingRefs
                    ? "Copie…"
                    : "Copier le référentiel pour IA"}
                </Button>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                2
              </span>
              <div className="flex flex-1 flex-col gap-1">
                <span>
                  <strong>Collez la réponse de l&apos;IA</strong> dans le
                  champ ci-dessous (Ctrl+V). Vous pouvez aussi charger vos
                  ingrédients existants pour les éditer.
                </span>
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
                    : "Charger mes ingrédients existants"}
                </Button>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                3
              </span>
              <div className="flex-1">
                <span>
                  <strong>Cliquez sur « Importer »</strong> en bas de la
                  fenêtre. Les référentiels (allergènes / catégories) sont
                  créés en premier, puis les ingrédients qui les référencent.
                </span>
              </div>
            </li>
          </ol>

          {/* Éditeur JSON */}
          <JsonEditor
            value={json}
            onChange={setJson}
            filename="ingredients.json"
            ariaLabel="Éditeur JSON des ingrédients"
            error={errorMessage}
          />

          {/* Statut de validation */}
          <div className="text-xs">
            {parsed.kind === "empty" && (
              <span className="text-muted-foreground">
                En attente de JSON… (collez la réponse de l&apos;IA ou chargez
                vos ingrédients existants)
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
                JSON valide · {totalCount} élément{totalCount > 1 ? "s" : ""}
                {parsed.allergens > 0 && ` · ${parsed.allergens} allergène(s)`}
                {parsed.categories > 0 &&
                  ` · ${parsed.categories} catégorie(s)`}
                {parsed.ingredients > 0 &&
                  ` · ${parsed.ingredients} ingrédient(s)`}
              </span>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={importing}
            className="h-11"
          >
            Annuler
          </Button>
          <Button
            type="button"
            onClick={handleImport}
            disabled={parsed.kind !== "valid" || importing}
            aria-busy={importing}
            className="h-11"
          >
            {importing ? "Import…" : "Importer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}