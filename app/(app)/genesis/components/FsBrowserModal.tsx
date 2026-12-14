/*
path :           app/(app)/genesis/components/FsBrowserModal.tsx
tag :            ["genesis", "fs", "browser", "modal", "component", "client"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Modale client d'exploration de dossiers. Affiche le
                 chemin courant, un bouton "remonter", la liste des
                 sous-dossiers (clic = entrer). Bouton "Choisir ce dossier"
                 → onSelect(currentPath) + fermeture. Bouton "Annuler".
                 "use client" requis : état local + Server Action.
flow:            FsBrowserModal({ open, initialPath, onSelect, onClose }) →
                 useEffect(open) → listDirsAction(initialPath) →
                 state { currentPath, parentPath, entries } →
                 clic dossier → listDirsAction(absolutePath) →
                 bouton Choisir → onSelect(currentPath).
ecosystem:       Genesis = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/app/(app)/genesis/actions/browse.ts"]
imports:         ["react", "lucide-react",
                  "@/app/(app)/genesis/actions/browse",
                  "@/components/ui/button"]
exports:         ["FsBrowserModal", "FsBrowserModalProps"]
useBy:           ["@/app/(app)/genesis/components/RootFsPicker.tsx"]

userStories:     ["*en tant que développeur je veux parcourir le disque pour choisir un dossier"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import {
  ArrowUp,
  Check,
  Folder,
  Loader2,
  X,
} from "lucide-react";
import {
  listDirsAction,
  type DirectoryEntry,
} from "@/app/(app)/genesis/actions/browse";
import { Button } from "@/components/ui/button";

export type FsBrowserModalProps = {
  open: boolean;
  initialPath?: string;
  onSelect: (absolutePath: string) => void;
  onClose: () => void;
};

export function FsBrowserModal({
  open,
  initialPath = "",
  onSelect,
  onClose,
}: FsBrowserModalProps) {
  const [currentPath, setCurrentPath] = React.useState("");
  const [parentPath, setParentPath] = React.useState<string | null>(null);
  const [entries, setEntries] = React.useState<DirectoryEntry[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (target?: string) => {
    setLoading(true);
    setError(null);
    const res = await listDirsAction(target);
    if (res.ok) {
      setCurrentPath(res.currentPath);
      setParentPath(res.parentPath);
      setEntries(res.entries);
    } else {
      setError(res.error);
      setEntries([]);
    }
    setLoading(false);
  }, []);

  React.useEffect(() => {
    if (open) void load(initialPath);
  }, [open, initialPath, load]);

  React.useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fs-browser-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-border bg-card sm:rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border p-3">
          <h2
            id="fs-browser-title"
            className="text-base font-semibold"
          >
            Choisir un dossier
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background hover:bg-accent/40"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {/* Chemin courant + remonter */}
        <div className="flex items-center gap-2 border-b border-border p-2">
          <button
            type="button"
            onClick={() => parentPath && void load(parentPath)}
            disabled={!parentPath || loading}
            aria-label="Remonter"
            className="inline-flex min-h-8 items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs hover:bg-accent/40 disabled:opacity-40"
          >
            <ArrowUp className="size-3.5" aria-hidden="true" />
            Remonter
          </button>
          <code className="min-w-0 flex-1 truncate rounded bg-muted px-2 py-1 font-mono text-[11px]">
            {currentPath || "…"}
          </code>
        </div>

        {/* Liste */}
        <div className="min-h-0 flex-1 overflow-auto p-2">
          {loading && (
            <div className="flex items-center justify-center gap-2 py-8 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Chargement…
            </div>
          )}
          {!loading && error && (
            <p className="rounded-lg border border-destructive/30 bg-destructive/10 p-2 text-xs text-destructive">
              {error}
            </p>
          )}
          {!loading && !error && entries.length === 0 && (
            <p className="py-6 text-center text-xs text-muted-foreground">
              Aucun sous-dossier.
            </p>
          )}
          {!loading && entries.length > 0 && (
            <ul className="flex flex-col gap-0.5">
              {entries.map((entry) => (
                <li key={entry.absolutePath}>
                  <button
                    type="button"
                    onClick={() => void load(entry.absolutePath)}
                    className="flex min-h-9 w-full items-center gap-2 rounded-md px-2 py-1 text-left text-sm hover:bg-accent/40"
                    title={entry.absolutePath}
                  >
                    <Folder
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span className="truncate">{entry.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 border-t border-border p-3">
          <Button type="button" variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button
            type="button"
            onClick={() => onSelect(currentPath)}
            disabled={!currentPath || loading}
          >
            <Check className="size-4" aria-hidden="true" />
            Choisir ce dossier
          </Button>
        </div>
      </div>
    </div>
  );
}