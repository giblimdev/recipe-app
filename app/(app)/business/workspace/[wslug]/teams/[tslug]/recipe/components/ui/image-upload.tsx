/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ui/image-upload.tsx
tag :            ["component", "ui", "upload", "image", "dropzone", "client"]
projectId:       <UltimateBaseApp>
type:            component
generic:         true

role:            Zone de dépôt d'image réutilisable (recette + ingrédient).
                 Affiche un aperçu immédiat via URL.createObjectURL pendant
                 l'upload, valide le MIME et la taille côté client AVANT
                 l'envoi (feedback instantané), envoie le fichier à un endpoint
                 configurable et expose l'URL finale via onChange. Aucun "asChild"
                 (shadcn base-ui). Reste silencieux si le fichier est invalide
                 sauf via onError — pas de crash, pas d'alerte native.

flow:            click/drop → validate(file) → preview immédiat → fetch POST
                 multipart vers endpoint → { url } → onChange(url) → onSuccess.
                 Erreur réseau ou 4xx → onError(message) et preview supprimé. 

ecosystem:       Recipe = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ui/image-upload.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/allergen-badge.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/empty-state.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/loading-skeleton.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/quantity-input.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/unit-badge.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/allergen.service.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/cost.service.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/slug.service.ts",
                   "@/lib/constants.ts",
                   "@/lib/utils/units.ts",
                   "@/lib/validations/recipe.ts",
                   "@/types/recipe/index.ts",
                 ]
relatedFiles:    ["@/components/ui/button.tsx",
                  "@/lib/utils.ts"]
imports:         ["react",
                  "@/components/ui/button",
                  "@/lib/utils"]
exports:         ["ImageUpload",
                  "ImageUploadProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-form.tsx"]

userStories:     ["*en tant qu'utilisateur je veux glisser une photo de recette et voir un aperçu immédiat"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import { useCallback, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ImageUploadProps = {
  value: string | null;
  onChange: (url: string | null) => void;
  endpoint?: string;
  accept?: string;
  maxSizeMB?: number;
  className?: string;
  disabled?: boolean;
  onError?: (message: string) => void;
  onSuccess?: (url: string) => void;
};

const DEFAULT_ACCEPT = "image/jpeg,image/png,image/webp,image/gif";
const DEFAULT_MAX_MB = 5;

function validateFile(
  file: File,
  accept: string,
  maxSizeMB: number,
): string | null {
  const accepted = accept.split(",").map((s) => s.trim());
  if (!accepted.includes(file.type)) {
    return "Format d'image non supporté (JPEG, PNG, WEBP ou GIF uniquement)";
  }
  if (file.size > maxSizeMB * 1024 * 1024) {
    return `L'image ne peut pas dépasser ${maxSizeMB} Mo`;
  }
  return null;
}

export function ImageUpload({
  value,
  onChange,
  endpoint = "/api/upload",
  accept = DEFAULT_ACCEPT,
  maxSizeMB = DEFAULT_MAX_MB,
  className,
  disabled = false,
  onError,
  onSuccess,
}: ImageUploadProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const displayUrl = preview ?? value;

  const fail = useCallback(
    (message: string) => {
      setLocalError(message);
      onError?.(message);
    },
    [onError],
  );

  const handleFile = useCallback(
    async (file: File) => {
      setLocalError(null);

      const error = validateFile(file, accept, maxSizeMB);
      if (error) {
        fail(error);
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);
      setUploading(true);

      try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch(endpoint, {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const body = await response.text().catch(() => "");
          throw new Error(body || `Échec de l'upload (${response.status})`);
        }

        const json = (await response.json()) as { url?: string };
        if (!json.url) {
          throw new Error("Réponse d'upload invalide");
        }

        onChange(json.url);
        onSuccess?.(json.url);
        setPreview(null);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        setPreview(null);
        fail(err instanceof Error ? err.message : "Échec de l'upload");
      } finally {
        setUploading(false);
      }
    },
    [accept, maxSizeMB, endpoint, onChange, onSuccess, fail],
  );

  const onInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) void handleFile(file);
    event.target.value = "";
  };

  const onDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragOver(false);
    if (disabled || uploading) return;
    const file = event.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const onDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    if (!disabled && !uploading) setDragOver(true);
  };

  const onDragLeave = () => setDragOver(false);

  const removeImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setLocalError(null);
    onChange(null);
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label
        htmlFor={inputId}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={cn(
          "relative flex aspect-video w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 border-dashed bg-muted/40 transition-colors",
          dragOver && "border-primary bg-primary/5",
          disabled && "pointer-events-none opacity-60",
          localError && "border-destructive",
        )}
      >
        {displayUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={displayUrl}
            alt="Aperçu de l'image"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 p-6 text-center">
            <span className="text-sm font-medium">
              Glissez une image ou cliquez pour parcourir
            </span>
            <span className="text-xs text-muted-foreground">
              JPEG, PNG, WEBP ou GIF — max {maxSizeMB} Mo
            </span>
          </div>
        )}

        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-sm">
            <span className="text-sm font-medium">Envoi en cours…</span>
          </div>
        )}

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          onChange={onInputChange}
          disabled={disabled || uploading}
          className="sr-only"
        />
      </label>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
        >
          {value ? "Remplacer l'image" : "Choisir une image"}
        </Button>
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled || uploading}
            onClick={removeImage}
          >
            Retirer
          </Button>
        )}
      </div>

      {localError && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {localError}
        </p>
      )}
    </div>
  );
}
