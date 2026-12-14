/*
path :           components/menu/MenuItemForm.tsx
tag :            ["menu", "item", "component", "form", "crud", "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Formulaire client de création / édition d'UN MenuItem.
                 Un seul plat à la fois. Le champ image accepte une URL
                 collée OU un fichier choisi depuis le device (data URL
                 base64). Un panneau JSON replié permet de pré-remplir le
                 formulaire depuis un objet JSON (optionnel).
flow:            MenuItemForm({ mode, workspaceId, teamId, workspaceSlug,
                 teamSlug, sections, defaultSection, initial }) → onSubmit →
                 createMenuItem | updateMenuItem → toast → redirect.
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

userStories:     ["*en tant que je veux créer ou éditer un plat",
                  "*en tant que je veux choisir une image depuis le device ou coller une URL"]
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

function isMenuItemJson(value: unknown): value is MenuItemJson {
  return typeof value === "object" && value !== null;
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

  const initial =
    rest.mode === "edit"
      ? {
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
        }
      : {
          section: rest.defaultSection ?? "",
          name: "",
          description: "",
          imageUrl: "",
          isVegetarian: false,
          isVegan: false,
          isSpicy: false,
          isGlutenFree: false,
          isAvailable: true,
          displayOrder: 0,
        };

  const [section, setSection] = React.useState<string>(initial.section);
  const [name, setName] = React.useState(initial.name);
  const [description, setDescription] = React.useState(initial.description);
  const [imageUrl, setImageUrl] = React.useState(initial.imageUrl);
  const [isVegetarian, setIsVegetarian] = React.useState(initial.isVegetarian);
  const [isVegan, setIsVegan] = React.useState(initial.isVegan);
  const [isSpicy, setIsSpicy] = React.useState(initial.isSpicy);
  const [isGlutenFree, setIsGlutenFree] = React.useState(initial.isGlutenFree);
  const [isAvailable, setIsAvailable] = React.useState(initial.isAvailable);
  const [displayOrder, setDisplayOrder] = React.useState(initial.displayOrder);
  const [pending, startTransition] = React.useTransition();

  // Panneau JSON replié — pré-remplissage optionnel.
  const [jsonText, setJsonText] = React.useState<string>("");
  const [jsonError, setJsonError] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const redirectTo = `/business/workspace/${workspaceSlug}/teams/${teamSlug}/menu/items`;

  const handleApplyJson = () => {
    setJsonError(null);
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      setJsonError("JSON invalide");
      return;
    }
    const candidate = Array.isArray(parsed) ? parsed[0] : parsed;
    if (!isMenuItemJson(candidate)) {
      setJsonError("JSON invalide : objet ou tableau d'objets attendu");
      return;
    }
    if (typeof candidate.Section === "string" || candidate.Section === null) {
      setSection(candidate.Section ?? "");
    }
    if (typeof candidate.name === "string") setName(candidate.name);
    if (
      typeof candidate.description === "string" ||
      candidate.description === null
    ) {
      setDescription(candidate.description ?? "");
    }
    if (typeof candidate.imageUrl === "string" || candidate.imageUrl === null) {
      setImageUrl(candidate.imageUrl ?? "");
    }
    if (typeof candidate.isVegetarian === "boolean") {
      setIsVegetarian(candidate.isVegetarian);
    }
    if (typeof candidate.isVegan === "boolean") setIsVegan(candidate.isVegan);
    if (typeof candidate.isSpicy === "boolean") setIsSpicy(candidate.isSpicy);
    if (typeof candidate.isGlutenFree === "boolean") {
      setIsGlutenFree(candidate.isGlutenFree);
    }
    if (typeof candidate.isAvailable === "boolean") {
      setIsAvailable(candidate.isAvailable);
    }
    if (typeof candidate.displayOrder === "number") {
      setDisplayOrder(candidate.displayOrder);
    }
    toast.success("Formulaire pré-rempli depuis le JSON");
  };

  const handleExportJson = () => {
    setJsonError(null);
    setJsonText(
      JSON.stringify(
        [
          {
            Section: section || null,
            name: name.trim(),
            description: description.trim() === "" ? null : description.trim(),
            imageUrl: imageUrl.trim() === "" ? null : imageUrl.trim(),
            isVegetarian,
            isVegan,
            isSpicy,
            isGlutenFree,
            isAvailable,
            displayOrder: Number(displayOrder) || 0,
          },
        ],
        null,
        2,
      ),
    );
  };

  const handleImageFile = async (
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
      setImageUrl(dataUrl);
      toast.success("Image chargée");
    } catch {
      toast.error("Impossible de lire l'image");
    } finally {
      event.target.value = "";
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (name.trim() === "") {
      toast.error("Le nom du plat est requis");
      return;
    }

    startTransition(async () => {
      const payload = {
        workspaceId,
        teamId,
        Section: section,
        name: name.trim(),
        description: description.trim() === "" ? null : description.trim(),
        imageUrl: imageUrl.trim() === "" ? null : imageUrl.trim(),
        isVegetarian,
        isVegan,
        isSpicy,
        isGlutenFree,
        isAvailable,
        displayOrder: Number(displayOrder) || 0,
      };

      const result =
        rest.mode === "create"
          ? await createMenuItem(payload)
          : await updateMenuItem({ id: rest.initial.id, ...payload });

      if (result.ok) {
        toast.success("Plat enregistré");
        router.push(redirectTo);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  };

  const sectionValue = section === "" ? NO_SECTION : section;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="item-section">Categories</Label>
          <Select
            value={sectionValue}
            onValueChange={(v) => {
              if (v == null || v === NO_SECTION) {
                setSection("");
              } else {
                setSection(v);
              }
            }}
          >
            <SelectTrigger id="item-section">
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
          <Label htmlFor="item-name">Nom du plat</Label>
          <Input
            id="item-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="ex. Burger maison"
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="item-description">Description (optionnel)</Label>
          <Textarea
            id="item-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="item-image">Image (URL ou fichier)</Label>
          <Input
            id="item-image"
            type="url"
            value={imageUrl.startsWith("data:") ? "" : imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://…"
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageFile}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              Choisir une image…
            </Button>
            {imageUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl}
                  alt="Aperçu"
                  className="h-10 w-10 rounded object-cover"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setImageUrl("")}
                >
                  Retirer
                </Button>
              </>
            ) : null}
          </div>
          {imageUrl.startsWith("data:") ? (
            <p className="text-xs text-muted-foreground">
              Image chargée depuis le device (data URL base64).
            </p>
          ) : null}
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-medium">Caractéristiques</legend>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isVegetarian}
              onChange={(e) => setIsVegetarian(e.target.checked)}
            />
            Végétarien
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isVegan}
              onChange={(e) => setIsVegan(e.target.checked)}
            />
            Vegan
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isSpicy}
              onChange={(e) => setIsSpicy(e.target.checked)}
            />
            Épicé
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isGlutenFree}
              onChange={(e) => setIsGlutenFree(e.target.checked)}
            />
            Sans gluten
          </label>
        </fieldset>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={isAvailable}
            onChange={(e) => setIsAvailable(e.target.checked)}
          />
          Disponible à la carte
        </label>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="item-order">Ordre d&apos;affichage</Label>
          <Input
            id="item-order"
            type="number"
            min={0}
            value={displayOrder}
            onChange={(e) => setDisplayOrder(Number(e.target.value))}
          />
        </div>
      </div>

      {/* Panneau JSON replié — optionnel */}
      <details className="rounded-lg border bg-muted/30 p-3">
        <summary className="cursor-pointer text-sm font-medium">
          Pré-remplir depuis un JSON (optionnel)
        </summary>
        <div className="mt-3 flex flex-col gap-2">
          <div className="flex flex-wrap gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExportJson}
            >
              Exporter l&apos;état courant
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleApplyJson}
              disabled={jsonText.trim() === ""}
            >
              Appliquer au formulaire
            </Button>
          </div>
          <Textarea
            value={jsonText}
            onChange={(e) => {
              setJsonText(e.target.value);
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
            rows={8}
            className="font-mono text-xs"
            spellCheck={false}
          />
          {jsonError ? (
            <p className="text-xs text-destructive">{jsonError}</p>
          ) : null}
        </div>
      </details>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(redirectTo)}
          disabled={pending}
        >
          Annuler
        </Button>
      </div>
    </form>
  );
}
