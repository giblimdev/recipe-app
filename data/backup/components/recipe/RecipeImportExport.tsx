/*
path :           components/recipe/RecipeImportExport.tsx
tag :            ["recipe", "component", "import", "export", "json", "crud"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Panneau client d'import/export JSON des recettes.
                 - Import : colle un JSON compatible bulkImportRecipesSchema,
                   appelle bulkImportRecipes, toast + reset.
                 - Export : copie dans le presse-papiers ou télécharge un .json
                   généré par serializeRecipesToImportJson.
                 - Modèle : charge RECIPE_IMPORT_TEMPLATE dans la textarea.
                 "use client" requis : state local + clipboard + Server Action.
flow:            RecipeImportExport({ exportJson }) →
                 textarea → validate JSON.parse → bulkImportRecipes →
                 toast → router.refresh().
                 Bouton Copier → navigator.clipboard.
                 Bouton Télécharger → Blob + URL.createObjectURL.
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/app/actions/recipe/bulkImportRecipes.ts",
                  "@/lib/json-templates/recipe.ts",
                  "@/lib/validations/recipe.ts",
                  "@/components/ui/button",
                  "@/components/ui/card"]
imports:         ["react", "next/navigation", "@/components/ui/button",
                  "@/components/ui/card",
                  "@/lib/json-templates/recipe",
                  "@/app/actions/recipe/bulkImportRecipes",
                  "sonner"]
exports:         ["RecipeImportExport", "RecipeImportExportProps"]
useBy:           ["@/app/(app)/business/reciepe/page.tsx"]

userStories:     ["*en tant que je veux importer/exporter les recettes en JSON"]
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
import { RECIPE_IMPORT_TEMPLATE } from "@/lib/json-templates/recipe";
import { bulkImportRecipes } from "@/app/actions/recipe/bulkImportRecipes";
import { toast } from "sonner";

export type RecipeImportExportProps = {
  /** JSON d'export courant, déjà sérialisé côté serveur. */
  exportJson: string;
};

export function RecipeImportExport({ exportJson }: RecipeImportExportProps) {
  const router = useRouter();
  const [jsonText, setJsonText] = React.useState("");
  const [pending, startTransition] = React.useTransition();

  const handleLoadTemplate = () => {
    setJsonText(JSON.stringify(RECIPE_IMPORT_TEMPLATE, null, 2));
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
      const result = await bulkImportRecipes(parsed);
      if (result.ok) {
        toast.success(`${result.count} recette(s) importée(s)`);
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
    a.download = `recipes-${new Date().toISOString().slice(0, 10)}.json`;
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
            le modèle ci-dessous. Chaque entrée devient une recette distincte.
          </p>
          <textarea
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            rows={12}
            placeholder='{ "items": [ { "title": "Crêpes", "description": "…", "steps": ["…"], "prepTimeMinutes": 10, "cookTimeMinutes": 15, "servings": 4, "ingredients": [] } ] }'
            aria-label="JSON d'import des recettes"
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
            Export du JSON courant (toutes les recettes actives).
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