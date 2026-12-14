/*
path :           components/ui/image-upload.tsx
tag :            ["ui", "image-upload", "client", "url-input", "preview"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Champ de sélection d'image. N'accepte QUE des URLs (string)
                 — aucun File, aucun Blob, aucune conversion base64. Cela
                 garantit que la valeur peut toujours être sérialisée dans une
                 Server Action sans dépasser la limite de body (1 MB par
                 défaut) et sans erreur "Invalid Server Action request".
                 Affiche un aperçu si value est définie, sinon un placeholder.
                 Bouton pour effacer, champ URL pour saisir, bouton "Utiliser".

flow:            value (string|null) → aperçu <img> ou placeholder →
                 saisie URL → onChange(url|null) → setValue dans le form parent.

ecosystem:       UI = ["@/components/ui/image-upload.tsx"]
relatedFiles:    ["@/components/ui/input",
                  "@/components/ui/button",
                  "@/lib/utils"]
imports:         ["react", "lucide-react",
                  "@/components/ui/input", "@/components/ui/button",
                  "@/lib/utils"]
exports:         ["ImageUpload", "ImageUploadProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-form.tsx"]

userStories:     ["*en tant qu'utilisateur je veux associer une image à une recette ou un ingrédient via son URL"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import { useState } from "react";
import { ImageIcon, Link2, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ImageUploadProps = {
  value: string | null;
  onChange: (url: string | null) => void;
  disabled?: boolean;
  className?: string;
};

export function ImageUpload({
  value,
  onChange,
  disabled = false,
  className,
}: ImageUploadProps) {
  const [urlInput, setUrlInput] = useState(value ?? "");
  const [imgError, setImgError] = useState(false);

  function applyUrl() {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      onChange(null);
      return;
    }
    // On refuse poliment tout ce qui n'est pas http(s) — protège contre
    // javascript:, data:, blob:, file: qui n'ont pas leur place en base.
    if (!/^https?:\/\//i.test(trimmed)) {
      setImgError(true);
      return;
    }
    setImgError(false);
    onChange(trimmed);
  }

  function clear() {
    setUrlInput("");
    setImgError(false);
    onChange(null);
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {value ? (
        <div className="relative aspect-video w-full overflow-hidden rounded-lg border bg-muted">
          {imgError ? (
            <div className="flex h-full items-center justify-center px-4 text-center text-sm text-destructive">
              Impossible de charger l&apos;image depuis cette URL
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt=""
              className="h-full w-full object-cover"
              onError={() => setImgError(true)}
            />
          )}
          <button
            type="button"
            onClick={clear}
            disabled={disabled}
            className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-background/90 text-destructive shadow-sm transition-colors hover:bg-background disabled:opacity-50"
            aria-label="Retirer l'image"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="flex aspect-video w-full items-center justify-center rounded-lg border border-dashed bg-muted/30">
          <ImageIcon className="h-10 w-10 text-muted-foreground/40" />
        </div>
      )}

      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
        <Input
          type="url"
          inputMode="url"
          placeholder="https://exemple.com/image.jpg"
          value={urlInput}
          onChange={(e) => {
            setUrlInput(e.target.value);
            setImgError(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              applyUrl();
            }
          }}
          disabled={disabled}
          className="flex-1"
          aria-invalid={imgError ? true : undefined}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={applyUrl}
          disabled={disabled || !urlInput.trim()}
          className="gap-1.5"
        >
          <Link2 className="h-4 w-4" />
          Utiliser
        </Button>
      </div>

      {imgError && (
        <p role="alert" className="text-xs text-destructive">
          URL invalide — elle doit commencer par http:// ou https://
        </p>
      )}
    </div>
  );
}