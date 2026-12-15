/*
path :           components/shared/JsonEditor.tsx
tag :            ["ui", "shared", "json", "import-export", "editor", "a11y"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Éditeur JSON monospace avec boutons Copier / Télécharger /
                 Importer (fichier). Affiche compteur de lignes, état copié
                 (feedback 2s), zone d'erreur externe. Boutons 44×44.
                 Utilisé par AllergenJsonManager et RecipeJsonManager.

flow :           value/onChange (contrôlé) → Textarea + actions.
                 Copier → clipboard.writeText, feedback local.
                 Télécharger → Blob + URL.createObjectURL + <a download>.
                 Importer → input file → file.text() → onChange.

ecosystem :      SharedUI = [ ... tableau complet ]
relatedFiles :   ["@/components/allergen/AllergenJsonManager.tsx", "@/components/recipe/RecipeJsonManager.tsx"]
imports :        ["react", "lucide-react", "@/components/ui/button", "@/components/ui/textarea"]
exports :        ["JsonEditor", "JsonEditorProps"]
useBy :          ["@/components/allergen/AllergenJsonManager.tsx", "@/components/recipe/RecipeJsonManager.tsx"]

userStories :    ["*en tant qu'utilisateur je veux copier, télécharger et importer un JSON facilement",
                  "*en tant qu'utilisateur je veux voir les erreurs de JSON directement sous l'éditeur"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";
// "use client" requis : clipboard, ref fichier, state copié.

import { useCallback, useRef, useState } from "react";
import { Check, Copy, Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export type JsonEditorProps = {
  value: string;
  onChange: (value: string) => void;
  filename?: string;
  ariaLabel?: string;
  error?: string;
  className?: string;
  readOnly?: boolean;
};

export function JsonEditor({
  value,
  onChange,
  filename = "data.json",
  ariaLabel = "Éditeur JSON",
  error,
  className,
  readOnly = false,
}: JsonEditorProps) {
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const lineCount = value === "" ? 0 : value.split("\n").length;

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard indisponible : feedback silencieux
    }
  }, [value]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([value], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [value, filename]);

  const handleFile = useCallback(
    async (file: File) => {
      const text = await file.text();
      onChange(text);
    },
    [onChange],
  );

  return (
    <div className={`flex flex-col gap-2 ${className ?? ""}`}>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void handleCopy()}
          aria-label="Copier le JSON dans le presse-papiers"
          className="h-11"
        >
          {copied ? (
            <Check className="mr-2 h-4 w-4" aria-hidden="true" />
          ) : (
            <Copy className="mr-2 h-4 w-4" aria-hidden="true" />
          )}
          {copied ? "Copié" : "Copier"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleDownload}
          aria-label="Télécharger le JSON"
          className="h-11"
        >
          <Download className="mr-2 h-4 w-4" aria-hidden="true" />
          Télécharger
        </Button>
        {!readOnly && (
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileRef.current?.click()}
              aria-label="Importer un fichier JSON"
              className="h-11"
            >
              <Upload className="mr-2 h-4 w-4" aria-hidden="true" />
              Importer
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFile(file);
                e.target.value = "";
              }}
            />
          </>
        )}
      </div>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        readOnly={readOnly}
        aria-label={ariaLabel}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? "json-editor-error" : undefined}
        className="min-h-[320px] font-mono text-xs sm:text-sm"
        spellCheck={false}
      />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {lineCount} ligne{lineCount > 1 ? "s" : ""}
        </span>
        {error && (
          <span
            id="json-editor-error"
            role="alert"
            className="text-destructive"
          >
            {error}
          </span>
        )}
      </div>
    </div>
  );
}