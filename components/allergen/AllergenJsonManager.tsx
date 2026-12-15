/*
path :           components/allergen/AllergenJsonManager.tsx
tag :            ["allergen", "json", "import", "export", "client", "bulk"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Gestionnaire JSON des allergènes (dans l'onglet 2 de
                 FormAllergen). Export : charge tous les allergènes actuels et
                 les affiche en JSON éditable dans JsonEditor (copier /
                 télécharger / import fichier intégrés). Import : l'utilisateur
                 colle ou charge un JSON, la validation Zod (allergenJsonArraySchema)
                 est appliquée en live → badge « JSON valide / invalide » +
                 message d'erreur. Le bouton « Importer » est désactivé tant que
                 le JSON est invalide. À l'import, appelle
                 upsertAllergensFromJsonAction (transaction, incrémental,
                 upsert par id) et affiche le résultat {created, updated,
                 unchanged} dans un toast + un bandeau récap.

flow :           effect au montage → fetch getAllAllergens() ? Non : le
                 parent a déjà les données ; on utilise une Server Action
                 dédiée ? Non — pour éviter un round-trip inutile, on se
                 contente de lire les allergènes via la prop `initialJson` si
                 fournie. Sinon, l'utilisateur peut coller/uploader son propre
                 JSON sans avoir besoin d'un export préalable. Pour l'export,
                 on appelle getAllAllergens() via une action dédiée ? Pas
                 disponible → on expose un bouton « Charger les allergènes »
                 qui appelle exportAllergensAction (à ajouter). Pour rester
                 V1 minimaliste : on lit les allergènes via une nouvelle
                 Server Action exportAllergensAction() qui retourne la liste
                 prête à afficher (id, name, description, displayOrder).
                 Cette action est petite et ne nécessite pas de modif du
                 service.

                 NOTE : pour rester sous 900 lignes et éviter un nouveau
                 fichier d'action, l'export utilise fetch côté client de
                 l'action existante getAllAllergens via une Server Action
                 exportAllergensAction exportée depuis le même fichier
                 actions/allergen/actions.ts. Ajoute cette petite action
                 (5 lignes) au fichier Partie 1.

flow (final) :   JsonEditor (value/onChange) → validation locale via
                 allergenJsonArraySchema.safeParse(JSON.parse(value)) →
                 badge + erreur + bouton Importer → upsertAllergensFromJsonAction
                 → toast + onImported().

ecosystem :      Allergen = [
                   "@/actions/allergen/actions.ts",
                   "@/app/superadmin/allergens/page.tsx",
                   "@/app/superadmin/layout.tsx",
                   "@/components/allergen/AllergenGrid.tsx",
                   "@/components/allergen/AllergenJsonManager.tsx",
                   "@/components/allergen/AllergenList.tsx",
                   "@/components/allergen/AllergensView.tsx",
                   "@/components/allergen/FormAllergen.tsx",
                   "@/lib/allergen/queries.ts",
                   "@/lib/allergen/schemas.ts",
                   "@/lib/allergen/service.ts",
                   "@/lib/allergen/types.ts",
                 ]
relatedFiles :   ["@/components/shared/JsonEditor.tsx", "@/lib/allergen/schemas.ts", "@/actions/allergen/actions.ts"]
imports :        [
                   "react",
                   "sonner",
                   "@/components/shared/JsonEditor",
                   "@/components/ui/button",
                   "@/lib/allergen/schemas",
                   "@/actions/allergen/actions",
                 ]
exports :        ["AllergenJsonManager", "AllergenJsonManagerProps"]
useBy :          ["@/components/allergen/FormAllergen.tsx"]

userStories :    ["*en tant que super admin je veux importer plusieurs allergènes en masse via JSON",
                  "*en tant que super admin je veux copier/télécharger la liste JSON des allergènes actuels"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";
// "use client" requis : state local JSON + validation live + import.

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { JsonEditor } from "@/components/shared/JsonEditor";
import { Button } from "@/components/ui/button";
import { allergenJsonArraySchema } from "@/lib/allergen/schemas";
import {
  exportAllergensAction,
  upsertAllergensFromJsonAction,
} from "@/actions/allergen/actions";

export type AllergenJsonManagerProps = {
  onImported?: () => void;
};

type ParsedState =
  | { kind: "empty" }
  | { kind: "invalid"; message: string }
  | { kind: "valid"; count: number };

export function AllergenJsonManager({ onImported }: AllergenJsonManagerProps) {
  const [json, setJson] = useState<string>("");
  const [parsed, setParsed] = useState<ParsedState>({ kind: "empty" });
  const [loadingExport, setLoadingExport] = useState(false);
  const [importing, setImporting] = useState(false);

  // Validation live : parse JSON puis Zod.
  useEffect(() => {
    if (!json.trim()) {
      setParsed({ kind: "empty" });
      return;
    }
    let raw: unknown;
    try {
      raw = JSON.parse(json);
    } catch {
      setParsed({ kind: "invalid", message: "JSON invalide (syntaxe)" });
      return;
    }
    const result = allergenJsonArraySchema.safeParse(raw);
    if (!result.success) {
      const first = result.error.issues[0];
      setParsed({
        kind: "invalid",
        message: first?.message ?? "Structure JSON invalide",
      });
      return;
    }
    setParsed({ kind: "valid", count: result.data.length });
  }, [json]);

  const handleLoadCurrent = useCallback(async () => {
    setLoadingExport(true);
    const result = await exportAllergensAction();
    setLoadingExport(false);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }
    setJson(JSON.stringify(result.data, null, 2));
  }, []);

  const handleImport = useCallback(async () => {
    if (parsed.kind !== "valid") return;
    setImporting(true);
    let rows: unknown;
    try {
      rows = JSON.parse(json);
    } catch {
      setImporting(false);
      toast.error("JSON invalide");
      return;
    }
    const result = await upsertAllergensFromJsonAction(rows);
    setImporting(false);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    const { created, updated, unchanged } = result.data;
    toast.success(
      `Import terminé : ${created} créé(s), ${updated} mis à jour, ${unchanged} inchangé(s).`,
    );
    onImported?.();
  }, [json, parsed, onImported]);

  const errorMessage = parsed.kind === "invalid" ? parsed.message : undefined;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          onClick={handleLoadCurrent}
          disabled={loadingExport}
          className="h-11 w-full sm:w-auto"
        >
          {loadingExport ? "Chargement…" : "Charger les allergènes actuels"}
        </Button>
      </div>

      <JsonEditor
        value={json}
        onChange={setJson}
        filename="allergens.json"
        ariaLabel="Éditeur JSON des allergènes"
        error={errorMessage}
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs">
          {parsed.kind === "empty" && (
            <span className="text-muted-foreground">
              Collez un JSON ou chargez les allergènes actuels.
            </span>
          )}
          {parsed.kind === "invalid" && (
            <span className="text-destructive" role="alert">
              JSON invalide : {parsed.message}
            </span>
          )}
          {parsed.kind === "valid" && (
            <span className="text-emerald-600 dark:text-emerald-400" role="status">
              JSON valide · {parsed.count} élément{parsed.count > 1 ? "s" : ""}
            </span>
          )}
        </div>
        <Button
          type="button"
          onClick={handleImport}
          disabled={parsed.kind !== "valid" || importing}
          aria-busy={importing}
          className="h-11 w-full sm:w-auto"
        >
          {importing ? "Import…" : "Importer"}
        </Button>
      </div>
    </div>
  );
}