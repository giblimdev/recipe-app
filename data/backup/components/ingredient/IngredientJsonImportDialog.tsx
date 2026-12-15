/*
path :           components/ingredient/IngredientJsonImportDialog.tsx
tag :            ["ingredient", "json", "import", "dialog", "client", "bulk"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Modale d'import JSON en masse des ingrédients.
                 - Textarea (JsonEditor) avec validation live Zod
                   (ingredientJsonArraySchema) → dérivée via useMemo
                   (pas de useEffect + setState → évite le warning React).
                 - Bouton "Coller depuis le presse-papier" (navigator.clipboard
                   .readText, fallback message si refus).
                 - Bouton "Charger les ingrédients actuels" → exportIngredients
                   Action → pré-remplit le textarea.
                 - Badge statut (vide / JSON invalide / JSON valide · N éléments).
                 - Bouton "Importer" désactivé tant que JSON invalide.
                 - Toast résultat { created, updated, unchanged }.
                 - onImported callback → IngredientsView fait router.refresh().

flow :           ingredientJsonArraySchema.safeParse(JSON.parse(json)) →
                 upsertIngredientsFromJsonAction(workspaceId, rows) → toast +
                 onImported.

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/components/shared/JsonEditor.tsx", "@/lib/ingredient/schemas.ts", "@/actions/ingredient/actions.ts"]
imports :        ["react", "sonner", "lucide-react", "@/components/shared/JsonEditor", "@/components/ui/button", "@/components/ui/dialog", "@/lib/ingredient/schemas", "@/actions/ingredient/actions"]
exports :        ["IngredientJsonImportDialog", "IngredientJsonImportDialogProps"]
useBy :          ["@/components/ingredient/IngredientsView.tsx"]

userStories :    ["*en tant qu'utilisateur je veux coller un JSON d'ingrédients pour les créer/modifier en masse",
                  "*en tant qu'utilisateur je veux charger mes ingrédients actuels en JSON éditable"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useMemo, useState, useCallback } from "react";
import { toast } from "sonner";
import { ClipboardPaste, Download } from "lucide-react";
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
import { ingredientJsonArraySchema } from "@/lib/ingredient/schemas";
import {
  exportIngredientsAction,
  upsertIngredientsFromJsonAction,
} from "@/actions/ingredient/actions";

export type IngredientJsonImportDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: string;
  onImported?: () => void;
};

type ParsedState =
  | { kind: "empty" }
  | { kind: "invalid"; message: string }
  | { kind: "valid"; count: number };

export function IngredientJsonImportDialog({
  open,
  onOpenChange,
  workspaceId,
  onImported,
}: IngredientJsonImportDialogProps) {
  const [json, setJson] = useState("");
  const [loadingExport, setLoadingExport] = useState(false);
  const [importing, setImporting] = useState(false);

  // Validation dérivée via useMemo — pas de useEffect + setState (warning React)
  const parsed = useMemo<ParsedState>(() => {
    if (!json.trim()) return { kind: "empty" };
    let raw: unknown;
    try {
      raw = JSON.parse(json);
    } catch {
      return { kind: "invalid", message: "JSON invalide (syntaxe)" };
    }
    const result = ingredientJsonArraySchema.safeParse(raw);
    if (!result.success) {
      const first = result.error.issues[0];
      return {
        kind: "invalid",
        message: first?.message ?? "Structure JSON invalide",
      };
    }
    return { kind: "valid", count: result.data.length };
  }, [json]);

  const handlePaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text) {
        toast.error("Le presse-papier est vide.");
        return;
      }
      setJson(text);
    } catch {
      toast.error(
        "Impossible de lire le presse-papier. Utilisez Ctrl+V dans le champ.",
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
    setJson(JSON.stringify(result.data, null, 2));
  }, [workspaceId]);

  const handleImport = useCallback(async () => {
    if (parsed.kind !== "valid") return;
    setImporting(true);
    let rows: unknown;
    try {
      rows = JSON.parse(json);
    } catch {
      setImporting(false);
      toast.error("JSON invalide");
      return;
    }
    const result = await upsertIngredientsFromJsonAction(workspaceId, rows);
    setImporting(false);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }
    const { created, updated, unchanged } = result.data;
    toast.success(
      `Import terminé : ${created} créé(s), ${updated} mis à jour, ${unchanged} inchangé(s).`,
    );
    setJson("");
    onImported?.();
    onOpenChange(false);
  }, [json, parsed, workspaceId, onImported, onOpenChange]);

  const errorMessage = parsed.kind === "invalid" ? parsed.message : undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Importer des ingrédients (JSON)</DialogTitle>
          <DialogDescription>
            Collez un tableau JSON d&apos;ingrédients. Les ingrédients dont le
            nom existe déjà seront mis à jour, les autres seront créés.{" "}
            <a
              href="#format"
              onClick={(e) => {
                e.preventDefault();
                toast.info(
                  'Format : [{ "name": "...", "unitPrice": 3.5, "defaultUnit": "KG", "categoryIds": ["..."], "allergenIds": ["..."] }]',
                );
              }}
              className="underline"
            >
              Voir le format
            </a>
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={handlePaste}
              className="h-11 w-full sm:w-auto"
            >
              <ClipboardPaste className="mr-2 h-4 w-4" />
              Coller depuis le presse-papier
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleLoadCurrent}
              disabled={loadingExport}
              className="h-11 w-full sm:w-auto"
            >
              <Download className="mr-2 h-4 w-4" />
              {loadingExport ? "Chargement…" : "Charger les ingrédients actuels"}
            </Button>
          </div>

          <JsonEditor
            value={json}
            onChange={setJson}
            filename="ingredients.json"
            ariaLabel="Éditeur JSON des ingrédients"
            error={errorMessage}
          />

          <div className="text-xs">
            {parsed.kind === "empty" && (
              <span className="text-muted-foreground">
                Collez un JSON, chargez les ingrédients actuels, ou utilisez le
                bouton Coller.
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
                JSON valide · {parsed.count} élément
                {parsed.count > 1 ? "s" : ""}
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