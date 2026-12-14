/*
path :           app/(app)/genesis/components/RootFsPicker.tsx
tag :            ["genesis", "fs", "picker", "component", "client", "browse"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Sélecteur de dossier racine AVEC bouton « Parcourir ».
                 Le bouton ouvre une modale (FsBrowserModal) qui liste les
                 dossiers du disque côté serveur. L'utilisateur navigue
                 (clic = entrer, Remonter) et clique « Choisir ce dossier »
                 → le chemin absolu est injecté dans l'input via onChange.
                 Le champ texte reste disponible pour saisir/tapoter un
                 chemin manuellement.
flow:            RootFsPicker → input + bouton Parcourir → open modal →
                 FsBrowserModal → onSelect(absolutePath) → onChange(path) →
                 resolveRootAction(path) → badge Valide/Introuvable.
ecosystem:       Genesis = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/app/(app)/genesis/actions/browse.ts",
                  "@/app/(app)/genesis/actions/resolveRoot.ts",
                  "@/app/(app)/genesis/components/FsBrowserModal.tsx"]
imports:         ["react", "lucide-react", "@/app/(app)/genesis/actions/resolveRoot",
                  "@/app/(app)/genesis/components/FsBrowserModal",
                  "@/components/ui/badge", "@/components/ui/button",
                  "@/components/ui/input"]
exports:         ["RootFsPicker", "RootFsPickerProps"]
useBy:           ["@/app/(app)/genesis/create-files/CreateFileForm.tsx",
                  "@/app/(app)/genesis/read-files/ReadFilesView.tsx",
                  "@/app/(app)/genesis/history/HistoryView.tsx"]

userStories:     ["*en tant que développeur je veux choisir le dossier racine de lecture/écriture",
                  "*en tant que développeur je veux parcourir le disque pour choisir un dossier",
                  "*en tant que développeur je veux voir la racine réellement utilisée",
                  "*en tant que développeur je veux savoir si mon chemin est valide"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
"use client";

import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  FolderOpen,
  RotateCcw,
} from "lucide-react";
import {
  resolveRootAction,
  type ResolveRootResult,
} from "@/app/(app)/genesis/actions/resolveRoot";
import { FsBrowserModal } from "@/app/(app)/genesis/components/FsBrowserModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type RootFsPickerProps = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
};

export function RootFsPicker({
  value,
  onChange,
  label = "Dossier racine",
}: RootFsPickerProps) {
  const [resolved, setResolved] = React.useState<ResolveRootResult | null>(
    null,
  );
  const [loading, setLoading] = React.useState(false);
  const [browserOpen, setBrowserOpen] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    setLoading(true);
    resolveRootAction(value || undefined)
      .then((res) => {
        if (!cancelled) setResolved(res);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [value]);

  // Narrowing : on sépare les cas ok / erreur pour accéder à "exists" sans TS2339.
  const okResult =
    resolved && resolved.ok ? resolved : null;
  const errorResult =
    resolved && !resolved.ok ? resolved : null;

  const isValid =
    okResult !== null && okResult.exists && okResult.isDirectory;
  const isInvalid = okResult !== null && !isValid;
  const hasError = errorResult !== null;

  function handleSelectFromBrowser(absolutePath: string) {
    setBrowserOpen(false);
    onChange(absolutePath);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-1">
        <label htmlFor="root-fs" className="text-sm font-medium">
          {label}
        </label>
        <p className="text-xs text-muted-foreground">
          Clique sur « Parcourir » pour choisir un dossier, ou saisis un
          chemin manuellement (absolu ou relatif à la racine du projet).
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id="root-fs"
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="(défaut : racine du projet)"
          className="min-w-0 flex-1 font-mono text-xs"
        />
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setBrowserOpen(true)}
          >
            <FolderOpen className="size-4" aria-hidden="true" />
            Parcourir
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => onChange("")}
            disabled={!value}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Racine projet
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {loading && (
          <Badge variant="outline" className="text-xs">
            Vérification…
          </Badge>
        )}

        {!loading && okResult && (
          <>
            <Badge
              variant="outline"
              className="gap-1 font-mono text-[11px] font-normal"
            >
              Racine effective : {okResult.effectiveRoot}
            </Badge>
            {isValid ? (
              <Badge
                variant="outline"
                className="gap-1 border-emerald-500/30 text-emerald-700 dark:text-emerald-400"
              >
                <CheckCircle2 className="size-3" aria-hidden="true" />
                Valide
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="gap-1 border-destructive/30 text-destructive"
              >
                <AlertCircle className="size-3" aria-hidden="true" />
                {okResult.isDirectory ? "Invalide" : "Pas un dossier"}
              </Badge>
            )}
          </>
        )}

        {!loading && hasError && errorResult && (
          <>
            <Badge
              variant="outline"
              className="gap-1 border-destructive/30 text-destructive"
            >
              <AlertCircle className="size-3" aria-hidden="true" />
              Introuvable
            </Badge>
            <span className="text-xs text-destructive">
              {errorResult.error}
            </span>
          </>
        )}
      </div>

      <FsBrowserModal
        open={browserOpen}
        initialPath={value || undefined}
        onSelect={handleSelectFromBrowser}
        onClose={() => setBrowserOpen(false)}
      />
    </div>
  );
}