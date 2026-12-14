/*
path :           app/(app)/genesis/actions/browse.ts
tag :            ["genesis", "fs", "browse", "action", "server", "picker"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Actions pour l'explorateur de dossiers côté serveur.
                 listDirsAction(path) liste les sous-dossiers d'un chemin
                 (ou les racines du disque si path vide). Retourne le
                 chemin parent pour la navigation "remonter". Aucune
                 restriction d'accès : à utiliser en local uniquement.
flow:            listDirsAction(path?) → path || os.homedir() →
                 fs.readdir({ withFileTypes }) → filtre isDirectory →
                 tri alphabétique → retour { ok, currentPath, parentPath,
                 entries: [{ name, absolutePath }] }.
ecosystem:       Genesis = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/app/(app)/genesis/components/RootFsPicker.tsx"]
imports:         ["server-only", "node:fs", "node:path", "node:os"]
exports:         ["listDirsAction", "DirectoryEntry", "ListDirsResult"]
useBy:           ["@/app/(app)/genesis/components/RootFsPicker.tsx"]

userStories:     ["*en tant que développeur je veux parcourir le disque pour choisir un dossier"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import os from "node:os";

export type DirectoryEntry = {
  name: string;
  absolutePath: string;
};

export type ListDirsResult =
  | {
      ok: true;
      currentPath: string;
      parentPath: string | null;
      entries: DirectoryEntry[];
    }
  | { ok: false; error: string };

export async function listDirsAction(
  requestedPath?: string,
): Promise<ListDirsResult> {
  try {
    const target =
      requestedPath && requestedPath.trim()
        ? path.resolve(requestedPath.trim())
        : os.homedir();

    const stat = await fs.stat(target);
    if (!stat.isDirectory()) {
      return { ok: false, error: `Pas un dossier : ${target}` };
    }

    const dirents = await fs.readdir(target, { withFileTypes: true });
    const entries: DirectoryEntry[] = [];

    for (const d of dirents) {
      if (!d.isDirectory()) continue;
      if (d.name.startsWith(".") && d.name !== ".config") continue;
      entries.push({
        name: d.name,
        absolutePath: path.join(target, d.name),
      });
    }

    entries.sort((a, b) => a.name.localeCompare(b.name));

    const parent = path.dirname(target);
    const parentPath = parent === target ? null : parent;

    return {
      ok: true,
      currentPath: target,
      parentPath,
      entries,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erreur inconnue.",
    };
  }
}