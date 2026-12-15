/*
path :           components/recipe/RecipeJsonManager.tsx
tag :            ["recipe", "json", "manager", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Modale d'export/import JSON des recettes (calquée sur
                 AllergenJsonManager).
                 - Export : bouton "Copier" (feedback "Copié ✓" 2s) +
                   "Télécharger .json".
                 - Import : textarea (paste) + drop zone fichier +
                   validation live (badge "JSON valide / invalide") +
                   bouton "Importer" désactivé tant qu'invalide +
                   prévisualisation post-import (created / updated / skipped)
                   + liste d'erreurs détaillées.

                 Le parent (RecipesView) fournit `recipes` pour l'export
                 et un callback `onImported` pour rafraîchir.

                 Workflow 3 étapes (spec) : Coller/Upload → Validation →
                 Prévisualisation → Confirmation. Simplifié ici en : coller
                 OU upload → badge valide → bouton Importer → résultat.

userStories :    ["*en tant qu'utilisateur je veux importer/exporter mes recettes en JSON"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useMemo, useState } from "react";
import { Copy, Download, Upload, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { exportRecipesToJson } from "@/lib/recipe/json-export";
import { recipeJsonArraySchema } from "@/lib/recipe/json-schema";
import { importRecipesFromJsonAction } from "@/actions/recipe/actions";
import type { ImportRecipeResult, RecipeRow } from "@/lib/recipe/types";

export type RecipeJsonManagerProps = {
  workspaceId: string;
  recipes: RecipeRow[];
  onImported: () => void;
};

export function RecipeJsonManager({
  workspaceId,
  recipes,
  onImported,
}: RecipeJsonManagerProps) {
  const [jsonText, setJsonText] = useState("");
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<ImportRecipeResult | null>(null);
  const [copied, setCopied] = useState(false);

  const exportJson = useMemo(
    () => JSON.stringify(exportRecipesToJson(recipes), null, 2),
    [recipes],
  );

  // Validation live du texte collé
  const validation = useMemo(() => {
    if (jsonText.trim() === "") return { status: "empty" as const };
    try {
      const parsed = JSON.parse(jsonText);
      const check = recipeJsonArraySchema.safeParse(parsed);
      if (check.success) {
        return { status: "valid" as const, count: check.data.length };
      }
      return {
        status: "invalid" as const,
        message: check.error.issues[0]?.message ?? "JSON invalide.",
      };
    } catch (e) {
      return {
        status: "invalid" as const,
        message: e instanceof Error ? e.message : "JSON invalide.",
      };
    }
  }, [jsonText]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(exportJson);
      setCopied(true);
      toast.success("JSON copié dans le presse-papier.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Impossible de copier dans le presse-papier.");
    }
  };

  const handleDownload = () => {
    const blob = new Blob([exportJson], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `recipes-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFile = async (file: File) => {
    const text = await file.text();
    setJsonText(text);
  };

  const handleImport = async () => {
    if (validation.status !== "valid") return;
    setImporting(true);
    setResult(null);

    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      setImporting(false);
      toast.error("JSON invalide.");
      return;
    }

    const res = await importRecipesFromJsonAction(workspaceId, parsed);
    setImporting(false);

    if (!res.success) {
      toast.error(res.error.message);
      return;
    }

    setResult(res.data);
    toast.success(
      `Import terminé : ${res.data.created} créées, ${res.data.updated} mises à jour, ${res.data.skipped} ignorées.`,
    );
    onImported();
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Section Export */}
      <section className="flex flex-col gap-3">
        <div>
          <h3 className="text-sm font-medium">Exporter</h3>
          <p className="text-xs text-muted-foreground">
            Toutes les recettes du workspace ({recipes.length}) au format JSON.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleCopy}
            aria-label="Copier le JSON"
            className="h-11"
          >
            {copied ? (
              <>
                <CheckCircle2 className="mr-2 h-4 w-4" /> Copié ✓
              </>
            ) : (
              <>
                <Copy className="mr-2 h-4 w-4" /> Copier
              </>
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleDownload}
            aria-label="Télécharger le fichier JSON"
            className="h-11"
          >
            <Download className="mr-2 h-4 w-4" /> Télécharger .json
          </Button>
        </div>
        <Textarea
          value={exportJson}
          readOnly
          rows={6}
          className="font-mono text-xs"
          aria-label="JSON exporté"
        />
      </section>

      {/* Section Import */}
      <section className="flex flex-col gap-3">
        <div>
          <h3 className="text-sm font-medium">Importer</h3>
          <p className="text-xs text-muted-foreground">
            Collez un JSON ou déposez un fichier .json. Upsert par id puis
            par slug. Les références d&apos;ingrédients doivent appartenir au
            workspace.
          </p>
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file) handleFile(file);
          }}
          className="rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground"
        >
          Glissez-déposez un fichier .json ici
          <div className="mt-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm">
              <Upload className="h-4 w-4" />
              <span>Choisir un fichier</span>
              <input
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
              />
            </label>
          </div>
        </div>

        <Textarea
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          rows={10}
          placeholder='[ { "title": "…", "slug": "…", "ingredients": [], "steps": [] } ]'
          className="font-mono text-xs"
          aria-label="JSON à importer"
        />

        <div className="flex items-center justify-between">
          <div aria-live="polite">
            {validation.status === "empty" && (
              <Badge variant="outline">En attente…</Badge>
            )}
            {validation.status === "valid" && (
              <Badge variant="default">
                <CheckCircle2 className="mr-1 h-3 w-3" />
                JSON valide ({validation.count} recette
                {validation.count > 1 ? "s" : ""})
              </Badge>
            )}
            {validation.status === "invalid" && (
              <Badge variant="destructive">
                <XCircle className="mr-1 h-3 w-3" />
                JSON invalide
              </Badge>
            )}
          </div>
          <Button
            type="button"
            onClick={handleImport}
            disabled={validation.status !== "valid" || importing}
            aria-busy={importing}
            className="h-11"
          >
            {importing ? "Import…" : "Importer"}
          </Button>
        </div>

        {validation.status === "invalid" && (
          <p className="text-xs text-destructive">{validation.message}</p>
        )}

        {result && (
          <div className="rounded-md border p-3 text-sm">
            <p>
              <strong>Résultat :</strong> {result.created} créée(s),{" "}
              {result.updated} mise(s) à jour, {result.skipped} ignorée(s).
            </p>
            {result.errors.length > 0 && (
              <ul className="mt-2 list-disc pl-5 text-xs text-destructive">
                {result.errors.map((err, i) => (
                  <li key={i}>
                    Ligne {err.index + 1}
                    {err.slug ? ` (${err.slug})` : ""} : {err.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    </div>
  );
}