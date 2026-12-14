/*
path :           components/ingredient/IngredientImportExport.tsx
tag :            ["ingredient", "component", "import", "export", "json", "crud"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Panneau client d'import/export JSON des ingrédients.
                 - Import : colle un JSON compatible bulkImportIngredientsSchema,
                   appelle bulkImportIngredients, toast + reset.
                 - Export : copie dans le presse-papiers ou télécharge un .json
                   généré par serializeIngredientsToImportJson.
                 - Modèle : charge INGREDIENT_IMPORT_TEMPLATE dans la textarea.
                 "use client" requis : state local + clipboard + Server Action.
flow:            IngredientImportExport({ exportJson }) →
                 textarea → validate JSON.parse → bulkImportIngredients →
                 toast → router.refresh() (revalidation via action).
                 Bouton Copier → navigator.clipboard.
                 Bouton Télécharger → Blob + URL.createObjectURL.
ecosystem:       Ingredient = [ ...voir lib/validations/ingredient.ts... ]
relatedFiles:    ["@/app/actions/ingredient/bulkImportIngredients.ts",
                  "@/lib/json-templates/ingredient.ts",
                  "@/lib/validations/ingredient.ts",
                  "@/components/ui/button",
                  "@/components/ui/card"]
imports:         ["react", "next/navigation", "@/components/ui/button",
                  "@/components/ui/card", "@/components/ui/input",
                  "@/lib/json-templates/ingredient",
                  "@/app/actions/ingredient/bulkImportIngredients",
                  "sonner"]
exports:         ["IngredientImportExport", "IngredientImportExportProps"]
useBy:           ["@/app/(app)/business/reciepe/ingredients/page.tsx"]

userStories:     ["*en tant que je veux importer/exporter les ingrédients en JSON"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { INGREDIENT_IMPORT_TEMPLATE } from "@/lib/json-templates/ingredient";
import { bulkImportIngredients } from "@/app/actions/ingredient/bulkImportIngredients";
import { toast } from "sonner";

export type IngredientImportExportProps = {
  /** JSON d'export courant, déjà sérialisé côté serveur. */
  exportJson: string;
};

export function IngredientImportExport({
  exportJson,
}: IngredientImportExportProps) {
  const router = useRouter();
  const [jsonText, setJsonText] = React.useState("");
  const [pending, startTransition] = React.useTransition();

  const handleLoadTemplate = () => {
    setJsonText(JSON.stringify(INGREDIENT_IMPORT_TEMPLATE, null, 2));
  };

  const handleImport = () => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      toast.error("JSON invalide : vérifiez la syntaxe.");
      return;
    }

    startTransition(async () => {
      const result = await bulkImportIngredients(parsed);
      if (result.ok) {
        toast.success(`${result.count} ingrédient(s) importé(s)`);
        setJsonText("");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  };

  const handleCopyExport = async () => {
    try {
      await navigator.clipboard.writeText(exportJson);
      toast.success("Export copié dans le presse-papiers");
    } catch {
      toast.error("Impossible de copier l'export");
    }
  };

  const handleDownloadExport = () => {
    const blob = new Blob([exportJson], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ingredients-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Fichier JSON téléchargé");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Import / Export JSON</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {/* Import */}
        <div className="flex flex-col gap-2">
          <p className="text-xs text-muted-foreground">
            Collez un JSON compatible avec le schéma d&apos;import, ou chargez
            le modèle ci-dessous. Chaque ligne devient un ingrédient distinct.
          </p>
          <textarea
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            rows={10}
            placeholder='{ "items": [ { "name": "Farine", "category": "CEREAL", "quantity": 500, "unit": "G", "note": null } ] }'
            aria-label="JSON d'import des ingrédients"
            className="w-full rounded-md border border-input bg-background p-3 font-mono text-xs"
          />
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" onClick={handleLoadTemplate}>
              Charger le modèle
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleImport}
              disabled={pending || jsonText.trim() === ""}
            >
              {pending ? "Import…" : "Importer"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setJsonText("")}
              disabled={jsonText === ""}
            >
              Effacer
            </Button>
          </div>
        </div>

        {/* Export */}
        <div className="flex flex-col gap-2 border-t border-border/60 pt-3">
          <p className="text-xs text-muted-foreground">
            Export du JSON courant (toutes les lignes de tous les ingrédients
            actifs).
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyExport}
            >
              Copier le JSON
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDownloadExport}
            >
              Télécharger .json
            </Button>
          </div>
          <pre className="max-h-60 overflow-auto rounded-lg border border-border/60 bg-muted/50 p-3 font-mono text-xs">
            <code>{exportJson}</code>
          </pre>
        </div>
      </CardContent>
    </Card>
  );
}