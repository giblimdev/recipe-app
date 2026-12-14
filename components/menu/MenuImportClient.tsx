/*
path :           components/menu/MenuImportClient.tsx
tag :            ["menu", "item", "component", "import", "export", "json"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Éditeur JSON client de la carte complète. Affiche un
                 <Textarea> initialisé avec tous les plats du restaurant.
                 Boutons :
                 - « Enregistrer » : envoie le JSON à importMenuItems
                   (create/update en DB), puis redirige vers /menu/items.
                 - « Recharger depuis la DB » : router.refresh() pour
                   relire les plats depuis la DB.
                 - « Copier » : copie le JSON affiché.
                 - « Vider » : remplace le contenu par [].
flow:            MenuImportClient({ workspaceId, teamId, workspaceSlug,
                 teamSlug, initialJson }) → useTransition → importMenuItems →
                 toast → router.push(/menu/items) → router.refresh().
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/app/actions/menu/importMenuItems"]
imports:         ["react", "next/navigation", "@/components/ui/button",
                  "@/components/ui/textarea",
                  "@/app/actions/menu/importMenuItems", "sonner"]
exports:         ["MenuImportClient", "MenuImportClientProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/import/page.tsx"]

userStories:     ["*en tant que je veux importer/exporter la carte en JSON",
                  "*en tant que je veux enregistrer en DB les modifications JSON"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { importMenuItems } from "@/app/actions/menu/importMenuItems";
import { toast } from "sonner";

export type MenuImportClientProps = {
  workspaceId: string;
  teamId: string;
  workspaceSlug: string;
  teamSlug: string;
  initialJson: string;
};

export function MenuImportClient({
  workspaceId,
  teamId,
  workspaceSlug,
  teamSlug,
  initialJson,
}: MenuImportClientProps) {
  const router = useRouter();
  const [json, setJson] = React.useState(initialJson);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(json);
      toast.success("JSON copié");
    } catch {
      toast.error("Copie impossible");
    }
  };

  const handleSave = () => {
    setError(null);
    let parsed: unknown;
    try {
      parsed = JSON.parse(json);
    } catch {
      setError("JSON invalide");
      return;
    }
    if (!Array.isArray(parsed) || parsed.length === 0) {
      setError("Le JSON doit être un tableau non vide");
      return;
    }

    startTransition(async () => {
      const result = await importMenuItems({
        workspaceId,
        teamId,
        items: parsed,
      });
      if (result.ok) {
        toast.success(
          `Enregistrement terminé : ${result.created} créé(s), ${result.updated} mis à jour`,
        );
        if (result.errors.length > 0) {
          toast.warning(
            `${result.errors.length} erreur(s) : ${result.errors
              .slice(0, 2)
              .join(" ; ")}`,
          );
        }
        // Redirection vers la liste des plats après succès.
        router.push(
          `/business/workspace/${workspaceSlug}/teams/${teamSlug}/menu/items`,
        );
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={handleSave} disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.refresh()}
          disabled={pending}
        >
          Recharger depuis la DB
        </Button>
        <Button type="button" variant="ghost" onClick={handleCopy}>
          Copier
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            setJson("[]");
            setError(null);
          }}
        >
          Vider
        </Button>
        <a
          href={`/business/workspace/${workspaceSlug}/teams/${teamSlug}/menu/items`}
          className="inline-flex h-9 items-center rounded-md px-3 text-sm text-muted-foreground hover:underline"
        >
          ← Retour aux plats
        </a>
      </div>

      {error ? <p className="text-xs text-destructive">{error}</p> : null}

      <Textarea
        value={json}
        onChange={(e) => {
          setJson(e.target.value);
          setError(null);
        }}
        rows={24}
        className="font-mono text-xs"
        spellCheck={false}
      />

      <p className="text-xs text-muted-foreground">
        Le JSON doit être un tableau d&apos;objets. Chaque objet nécessite au
        moins <code>name</code>. Si un plat du même nom existe déjà pour ce
        restaurant, il est mis à jour ; sinon il est créé. « Enregistrer »
        persiste en DB puis redirige vers la liste des plats. « Recharger depuis
        la DB » relit les plats sans rien modifier.
      </p>
    </div>
  );
}
