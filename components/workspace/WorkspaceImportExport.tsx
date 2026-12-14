/*
path :           components/workspace/WorkspaceImportExport.tsx
tag :            ["workspace", "component", "import", "export", "json"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Panneau client d'import/export JSON des Workspaces.
flow:            textarea → JSON.parse → bulkImportWorkspaces → toast ;
                 bouton Copier → clipboard ; bouton Télécharger → Blob.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/app/actions/workspace/bulkImportWorkspaces.ts",
                  "@/lib/json-templates/workspace.ts"]
imports:         ["react", "next/navigation", "@/components/ui/button",
                  "@/components/ui/card",
                  "@/lib/json-templates/workspace",
                  "@/app/actions/workspace/bulkImportWorkspaces", "sonner"]
exports:         ["WorkspaceImportExport", "WorkspaceImportExportProps"]
useBy:           ["@/app/(app)/business/workspace/page.tsx"]

userStories:     ["*en tant que je veux importer/exporter les workspaces en JSON"]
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
import { WORKSPACE_IMPORT_TEMPLATE } from "@/lib/json-templates/workspace";
import { bulkImportWorkspaces } from "@/app/actions/workspace/bulkImportWorkspaces";
import { toast } from "sonner";

export type WorkspaceImportExportProps = { exportJson: string };

export function WorkspaceImportExport({
  exportJson,
}: WorkspaceImportExportProps) {
  const router = useRouter();
  const [jsonText, setJsonText] = React.useState("");
  const [pending, startTransition] = React.useTransition();

  const handleLoadTemplate = () => {
    setJsonText(JSON.stringify(WORKSPACE_IMPORT_TEMPLATE, null, 2));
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
      const result = await bulkImportWorkspaces(parsed);
      if (result.ok) {
        toast.success(`${result.count} workspace(s) importé(s)`);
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
      toast.success("Export copié");
    } catch {
      toast.error("Impossible de copier");
    }
  };

  const handleDownloadExport = () => {
    const blob = new Blob([exportJson], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `workspaces-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Fichier téléchargé");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Import / Export JSON</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-xs text-muted-foreground">
            Collez un JSON compatible avec le schéma d&apos;import.
          </p>
          <textarea
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            rows={10}
            placeholder='{ "items": [ { "name": "Mon entreprise", "slug": "mon-entreprise", "description": "…", "status": "ACTIVE" } ] }'
            aria-label="JSON d'import des workspaces"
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

        <div className="flex flex-col gap-2 border-t border-border/60 pt-3">
          <p className="text-xs text-muted-foreground">
            Export JSON (workspaces actifs).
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