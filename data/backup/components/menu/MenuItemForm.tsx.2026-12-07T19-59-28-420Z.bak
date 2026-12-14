/*
path :           components/menu/MenuItemForm.tsx
tag :            ["menu", "item", "component", "form", "crud", "workspace", "team", "json"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Formulaire client de création / édition d'un MenuItem.
                 MenuItem est INDÉPENDANT de MenuSection : le plat peut
                 être créé sans section (Section = ""), puis assigné plus
                 tard via l'édition.
                 En mode create, permet de préparer PLUSIEURS plats dans
                 le même formulaire (bouton « + Ajouter un autre plat ») ;
                 ils sont créés en séquence au submit. En mode edit, un
                 seul plat.
                 Le champ image accepte une URL collée OU un fichier
                 choisi depuis le device (lu en base64 data URL).
                 Un bloc JSON (APRÈS le formulaire) éditable, copiable,
                 synchronisé et importable depuis un fichier .json permet
                 de saisir / exporter rapidement les champs.
                 « Appliquer » = remplir le formulaire depuis le JSON.
                 « Enregistrer » = créer / mettre à jour en base.
flow:            MenuItemForm({ mode, workspaceId, teamId, workspaceSlug,
                 teamSlug, sections, defaultSection, initial }) → onSubmit →
                 createMenuItem (xN) | updateMenuItem → toast → redirect.
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/app/actions/menu/createMenuItem.ts",
                  "@/app/actions/menu/updateMenuItem.ts",
                  "@/lib/validations/menu"]
imports:         ["react", "next/navigation", "@/components/ui/button",
                  "@/components/ui/input", "@/components/ui/label",
                  "@/components/ui/textarea",
                  "@/components/ui/select",
                  "@/app/actions/menu/createMenuItem",
                  "@/app/actions/menu/updateMenuItem", "sonner"]
exports:         ["MenuItemForm", "MenuItemFormProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/items/new/page.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/items/[itemId]/edit/page.tsx"]

userStories:     ["*en tant que je veux ajouter un ou plusieurs plats",
                  "*en tant que je veux choisir une image depuis le device ou coller une URL",
                  "*en tant que je veux importer/exporter un plat en JSON"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createMenuItem } from "@/app/actions/menu/createMenuItem";
import { updateMenuItem } from "@/app/actions/menu/updateMenuItem";
import { toast } from "sonner";

export type MenuItemFormSection = { name: string };

export type MenuItemFormProps =
  | {
      mode: "create";
      workspaceId: string;
      teamId: string;
      workspaceSlug: string;
      teamSlug: string;
      sections: MenuItemFormSection[];
      defaultSection?: string;
      initial?: undefined;
    }
  | {
      mode: "edit";
      workspaceId: string;
      teamId: string;
      workspaceSlug: string;
      teamSlug: string;
      sections: MenuItemFormSection[];
      initial: {
        id: string;
        Section: string | null;
        name: string;
        description: string | null;
        imageUrl: string | null;
        isVegetarian: boolean;
        isVegan: boolean;
        isSpicy: boolean;
        isGlutenFree: boolean;
        isAvailable: boolean;
        displayOrder: number;
      };
    };

const NO_SECTION = "__none__";

type MenuItemJson = {
  Section?: string | null;
  name?: string;
  description?: string | null;
  imageUrl?: string | null;
  isVegetarian?: boolean;
  isVegan?: boolean;
  isSpicy?: boolean;
  isGlutenFree?: boolean;
  isAvailable?: boolean;
  displayOrder?: number;
};

type DraftItem = {
  tempId: string;
  section: string;
  name: string;
  description: string;
  imageUrl: string;
  isVegetarian: boolean;
  isVegan: boolean;
  isSpicy: boolean;
  isGlutenFree: boolean;
  isAvailable: boolean;
  displayOrder: number;
};

function isMenuItemJson(value: unknown): value is MenuItemJson {
  return typeof value === "object" && value !== null;
}

function newDraft(partial?: Partial<DraftItem>): DraftItem {
  return {
    tempId: `tmp_${Math.random().toString(36).slice(2)}`,
    section: "",
    name: "",
    description: "",
    imageUrl: "",
    isVegetarian: false,
    isVegan: false,
    isSpicy: false,
    isGlutenFree: false,
    isAvailable: true,
    displayOrder: 0,
    ...partial,
  };
}

function draftToJson(d: DraftItem): MenuItemJson {
  return {
    Section: d.section || null,
    name: d.name.trim(),
    description: d.description.trim() === "" ? null : d.description.trim(),
    imageUrl: d.imageUrl.trim() === "" ? null : d.imageUrl.trim(),
    isVegetarian: d.isVegetarian,
    isVegan: d.isVegan,
    isSpicy: d.isSpicy,
    isGlutenFree: d.isGlutenFree,
    isAvailable: d.isAvailable,
    displayOrder: Number(d.displayOrder) || 0,
  };
}

export function MenuItemForm({
  workspaceId,
  teamId,
  workspaceSlug,
  teamSlug,
  sections,
  ...rest
}: MenuItemFormProps) {
  const router = useRouter();

  const initialDrafts: DraftItem[] =
    rest.mode === "edit"
      ? [
          newDraft({
            section: rest.initial.Section ?? "",
            name: rest.initial.name,
            description: rest.initial.description ?? "",
            imageUrl: rest.initial.imageUrl ?? "",
            isVegetarian: rest.initial.isVegetarian,
            isVegan: rest.initial.isVegan,
            isSpicy: rest.initial.isSpicy,
            isGlutenFree: rest.initial.isGlutenFree,
            isAvailable: rest.initial.isAvailable,
            displayOrder: rest.initial.displayOrder,
          }),
        ]
      : [newDraft({ section: rest.defaultSection ?? "" })];

  const [drafts, setDrafts] = React.useState<DraftItem[]>(initialDrafts);
  const [pending, startTransition] = React.useTransition();

  const updateDraft = (tempId: string, patch: Partial<DraftItem>) => {
    setDrafts((prev) =>
      prev.map((d) => (d.tempId === tempId ? { ...d, ...patch } : d)),
    );
  };

  const addDraft = () => {
    setDrafts((prev) => [
      ...prev,
      newDraft({ section: prev[0]?.section ?? "" }),
    ]);
  };

  const removeDraft = (tempId: string) => {
    setDrafts((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((d) => d.tempId !== tempId);
    });
  };

  // ─────────────────────────────────────────────
  // Bloc JSON — dérivé du 1er brouillon (mode create) ou du brouillon
  // unique (mode edit). En mode create multi, le JSON représente le
  // premier plat ; les autres sont saisis via le formulaire.
  // ─────────────────────────────────────────────
  const [jsonText, setJsonText] = React.useState<string>("");
  const [jsonError, setJsonError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [jsonDirty, setJsonDirty] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const firstDraft = drafts[0];

  const currentJson = React.useMemo(
    () => draftToJson(firstDraft),
    [firstDraft],
  );

  const displayedJson = React.useMemo(() => {
    if (jsonDirty) return jsonText;
    return JSON.stringify([currentJson], null, 2);
  }, [jsonDirty, jsonText, currentJson]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(displayedJson);
      setCopied(true);
      toast.success("JSON copié");
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Copie impossible");
    }
  };

  const handleResetJson = () => {
    setJsonDirty(false);
    setJsonText("");
    setJsonError(null);
  };

  const applyJson = (text: string): boolean => {
    setJsonError(null);
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      setJsonError("JSON invalide");
      return false;
    }

    const candidate = Array.isArray(parsed) ? parsed[0] : parsed;
    if (!isMenuItemJson(candidate)) {
      setJsonError("JSON invalide : objet ou tableau d'objets attendu");
      return false;
    }

    const patch: Partial<DraftItem> = {};
    if (typeof candidate.Section === "string" || candidate.Section === null) {
      patch.section = candidate.Section ?? "";
    }
    if (typeof candidate.name === "string") patch.name = candidate.name;
    if (
      typeof candidate.description === "string" ||
      candidate.description === null
    ) {
      patch.description = candidate.description ?? "";
    }
    if (typeof candidate.imageUrl === "string" || candidate.imageUrl === null) {
      patch.imageUrl = candidate.imageUrl ?? "";
    }
    if (typeof candidate.isVegetarian === "boolean") {
      patch.isVegetarian = candidate.isVegetarian;
    }
    if (typeof candidate.isVegan === "boolean")
      patch.isVegan = candidate.isVegan;
    if (typeof candidate.isSpicy === "boolean")
      patch.isSpicy = candidate.isSpicy;
    if (typeof candidate.isGlutenFree === "boolean") {
      patch.isGlutenFree = candidate.isGlutenFree;
    }
    if (typeof candidate.isAvailable === "boolean") {
      patch.isAvailable = candidate.isAvailable;
    }
    if (typeof candidate.displayOrder === "number") {
      patch.displayOrder = candidate.displayOrder;
    }

    updateDraft(firstDraft.tempId, patch);
    setJsonDirty(false);
    setJsonText("");
    return true;
  };

  const handleApplyJson = () => {
    if (applyJson(displayedJson)) {
      toast.success("Formulaire rempli depuis le JSON");
    }
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setJsonText(text);
      setJsonDirty(true);
      if (applyJson(text)) {
        toast.success(`Fichier « ${file.name} » chargé`);
      }
    } catch {
      setJsonError("Impossible de lire le fichier");
    } finally {
      event.target.value = "";
    }
  };

  // Image : fichier local → data URL base64 (démo). En prod, préférer un
  // upload S3/Cloudinary et stocker l'URL publique.
  const handleImageFile = async (
    tempId: string,
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Le fichier sélectionné n'est pas une image");
      event.target.value = "";
      return;
    }
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Lecture impossible"));
        reader.readAsDataURL(file);
      });
      updateDraft(tempId, { imageUrl: dataUrl });
      toast.success("Image chargée");
    } catch {
      toast.error("Impossible de lire l'image");
    } finally {
      event.target.value = "";
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Validation minimale côté client.
    const invalid = drafts.find((d) => d.name.trim() === "");
    if (invalid) {
      toast.error("Chaque plat doit avoir un nom");
      return;
    }

    startTransition(async () => {
      if (rest.mode === "edit") {
        const d = drafts[0];
        const result = await updateMenuItem({
          id: rest.initial.id,
          workspaceId,
          teamId,
          Section: d.section,
          name: d.name.trim(),
          description:
            d.description.trim() === "" ? null : d.description.trim(),
          imageUrl: d.imageUrl.trim() === "" ? null : d.imageUrl.trim(),
          isVegetarian: d.isVegetarian,
          isVegan: d.isVegan,
          isSpicy: d.isSpicy,
          isGlutenFree: d.isGlutenFree,
          isAvailable: d.isAvailable,
          displayOrder: Number(d.displayOrder) || 0,
        });

        if (result.ok) {
          toast.success("Plat enregistré");
          router.push(
            `/business/workspace/${workspaceSlug}/teams/${teamSlug}/menu`,
          );
          router.refresh();
        } else {
          toast.error(result.error);
        }
        return;
      }

      // mode create : créer chaque brouillon en séquence.
      let created = 0;
      for (const d of drafts) {
        const result = await createMenuItem({
          workspaceId,
          teamId,
          Section: d.section,
          name: d.name.trim(),
          description:
            d.description.trim() === "" ? null : d.description.trim(),
          imageUrl: d.imageUrl.trim() === "" ? null : d.imageUrl.trim(),
          isVegetarian: d.isVegetarian,
          isVegan: d.isVegan,
          isSpicy: d.isSpicy,
          isGlutenFree: d.isGlutenFree,
          isAvailable: d.isAvailable,
          displayOrder: Number(d.displayOrder) || 0,
        });
        if (result.ok) {
          created += 1;
        } else {
          toast.error(result.error);
          break;
        }
      }

      if (created > 0) {
        toast.success(
          created > 1 ? `${created} plats enregistrés` : "Plat enregistré",
        );
        router.push(
          `/business/workspace/${workspaceSlug}/teams/${teamSlug}/menu`,
        );
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* ─────────────────────────────────────────────
          FORMULAIRE — un ou plusieurs plats
          ───────────────────────────────────────────── */}
      <div className="flex flex-col gap-4">
        {drafts.map((draft, index) => {
          const sectionValue =
            draft.section === "" ? NO_SECTION : draft.section;
          const imageFileRef = React.createRef<HTMLInputElement>();

          return (
            <div
              key={draft.tempId}
              className="flex flex-col gap-3 rounded-lg border p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold">
                  {rest.mode === "edit" ? "Plat" : `Plat ${index + 1}`}
                </h2>
                {rest.mode === "create" && drafts.length > 1 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeDraft(draft.tempId)}
                  >
                    Retirer
                  </Button>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor={`section-${draft.tempId}`}>Section</Label>
                <Select
                  value={sectionValue}
                  onValueChange={(v) => {
                    if (v == null || v === NO_SECTION) {
                      updateDraft(draft.tempId, { section: "" });
                    } else {
                      updateDraft(draft.tempId, { section: v });
                    }
                  }}
                >
                  <SelectTrigger id={`section-${draft.tempId}`}>
                    <SelectValue placeholder="Choisir une section" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_SECTION}>Non assignée</SelectItem>
                    {sections.map((s) => (
                      <SelectItem key={s.name} value={s.name}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {sections.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    Aucune section active. Vous pourrez en créer une et
                    l&apos;assigner plus tard.
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor={`name-${draft.tempId}`}>Nom du plat</Label>
                <Input
                  id={`name-${draft.tempId}`}
                  value={draft.name}
                  onChange={(e) =>
                    updateDraft(draft.tempId, { name: e.target.value })
                  }
                  placeholder="ex. Burger maison"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor={`desc-${draft.tempId}`}>
                  Description (optionnel)
                </Label>
                <Textarea
                  id={`desc-${draft.tempId}`}
                  value={draft.description}
                  onChange={(e) =>
                    updateDraft(draft.tempId, { description: e.target.value })
                  }
                  rows={3}
                />
              </div>

              {/* Image : URL collée OU fichier depuis le device */}
              <div className="flex flex-col gap-2">
                <Label htmlFor={`img-url-${draft.tempId}`}>
                  Image (URL ou fichier)
                </Label>
                <Input
                  id={`img-url-${draft.tempId}`}
                  type="url"
                  value={
                    draft.imageUrl.startsWith("data:") ? "" : draft.imageUrl
                  }
                  onChange={(e) =>
                    updateDraft(draft.tempId, { imageUrl: e.target.value })
                  }
                  placeholder="https://…"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={imageFileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageFile(draft.tempId, e)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => imageFileRef.current?.click()}
                  >
                    Choisir une image…
                  </Button>
                  {draft.imageUrl ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={draft.imageUrl}
                        alt="Aperçu"
                        className="h-10 w-10 rounded object-cover"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          updateDraft(draft.tempId, { imageUrl: "" })
                        }
                      >
                        Retirer
                      </Button>
                    </>
                  ) : null}
                </div>
                {draft.imageUrl.startsWith("data:") ? (
                  <p className="text-xs text-muted-foreground">
                    Image chargée depuis le device (data URL base64).
                  </p>
                ) : null}
              </div>

              <fieldset className="flex flex-col gap-2">
                <legend className="text-sm font-medium">
                  Caractéristiques
                </legend>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={draft.isVegetarian}
                    onChange={(e) =>
                      updateDraft(draft.tempId, {
                        isVegetarian: e.target.checked,
                      })
                    }
                  />
                  Végétarien
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={draft.isVegan}
                    onChange={(e) =>
                      updateDraft(draft.tempId, { isVegan: e.target.checked })
                    }
                  />
                  Vegan
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={draft.isSpicy}
                    onChange={(e) =>
                      updateDraft(draft.tempId, { isSpicy: e.target.checked })
                    }
                  />
                  Épicé
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={draft.isGlutenFree}
                    onChange={(e) =>
                      updateDraft(draft.tempId, {
                        isGlutenFree: e.target.checked,
                      })
                    }
                  />
                  Sans gluten
                </label>
              </fieldset>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={draft.isAvailable}
                  onChange={(e) =>
                    updateDraft(draft.tempId, {
                      isAvailable: e.target.checked,
                    })
                  }
                />
                Disponible à la carte
              </label>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor={`order-${draft.tempId}`}>
                  Ordre d&apos;affichage
                </Label>
                <Input
                  id={`order-${draft.tempId}`}
                  type="number"
                  min={0}
                  value={draft.displayOrder}
                  onChange={(e) =>
                    updateDraft(draft.tempId, {
                      displayOrder: Number(e.target.value),
                    })
                  }
                />
              </div>
            </div>
          );
        })}

        {rest.mode === "create" ? (
          <div>
            <Button type="button" variant="outline" onClick={addDraft}>
              + Ajouter un autre plat
            </Button>
          </div>
        ) : null}
      </div>

      {/* ─────────────────────────────────────────────
          BLOC JSON — APRÈS le formulaire
          Le JSON reflète le premier plat. « Appliquer » remplit le
          formulaire depuis le JSON. « Enregistrer » (bouton du bas)
          persiste en base.
          ───────────────────────────────────────────── */}
      <div className="flex flex-col gap-2 rounded-lg border bg-muted/30 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="item-json" className="text-sm font-medium">
            JSON du premier plat (éditable et copiable)
          </Label>
          <div className="flex flex-wrap gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              Choisir un fichier…
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleApplyJson}
              disabled={displayedJson.trim() === ""}
            >
              Appliquer
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleResetJson}
            >
              Réinitialiser
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleCopy}
            >
              {copied ? "Copié !" : "Copier"}
            </Button>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={handleFileChange}
        />

        <Textarea
          id="item-json"
          value={displayedJson}
          onChange={(e) => {
            setJsonText(e.target.value);
            setJsonDirty(true);
            setJsonError(null);
          }}
          placeholder={`[
  {
    "Section": "Plats",
    "name": "Burger maison",
    "description": "Pain brioché, bœuf 150g, cheddar",
    "imageUrl": null,
    "isVegetarian": false,
    "isVegan": false,
    "isSpicy": false,
    "isGlutenFree": false,
    "isAvailable": true,
    "displayOrder": 0
  }
]`}
          rows={10}
          className="font-mono text-xs"
          spellCheck={false}
        />

        {jsonError ? (
          <p className="text-xs text-destructive">{jsonError}</p>
        ) : (
          <p className="text-xs text-muted-foreground">
            Le JSON reflète le premier plat et se met à jour quand vous modifiez
            le formulaire. Éditez-le à la main puis cliquez « Appliquer » pour
            remplir le formulaire. « Choisir un fichier… » importe un .json. «
            Copier » copie le JSON affiché. « Enregistrer » (bouton ci-dessous)
            persiste en base.
          </p>
        )}
      </div>

      {/* Boutons d'action */}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          {pending
            ? "Enregistrement…"
            : rest.mode === "create" && drafts.length > 1
              ? `Enregistrer ${drafts.length} plats`
              : "Enregistrer"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            router.push(
              `/business/workspace/${workspaceSlug}/teams/${teamSlug}/menu`,
            )
          }
          disabled={pending}
        >
          Annuler
        </Button>
      </div>
    </form>
  );
}
