/*
path :           components/menu/MenuItemForm.tsx
tag :            ["menu", "item", "component", "form", "crud", "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Formulaire client de création / édition d'un MenuItem.
                 MenuItem est INDÉPENDANT de MenuSection : le plat peut
                 être créé sans section (Section = ""), puis assigné plus
                 tard via l'édition. Le <Select> Section propose une option
                 « Non assignée » et est alimenté par les MenuSection.name
                 fournis en props (pas de fetch client).
flow:            MenuItemForm({ mode, workspaceId, teamId, workspaceSlug,
                 teamSlug, sections, defaultSection, initial }) → onSubmit →
                 payload avec Section (string, "" autorisé) →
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

userStories:     ["*en tant que je veux ajouter ou éditer un plat",
                  "*en tant que je veux assigner une section à un plat plus tard"]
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

// Sentinelle pour l'option « Non assignée » (shadcn Select n'accepte pas
// value="" de façon fiable).
const NO_SECTION = "__none__";

export function MenuItemForm({
  workspaceId,
  teamId,
  workspaceSlug,
  teamSlug,
  sections,
  ...rest
}: MenuItemFormProps) {
  const router = useRouter();

  // Normalisation : Section peut être null en DB → on force string.
  const initial =
    rest.mode === "edit"
      ? {
          ...rest.initial,
          Section: rest.initial.Section ?? "",
        }
      : {
          Section: rest.defaultSection ?? "",
          name: "",
          description: null as string | null,
          imageUrl: null as string | null,
          isVegetarian: false,
          isVegan: false,
          isSpicy: false,
          isGlutenFree: false,
          isAvailable: true,
          displayOrder: 0,
        };

  const [section, setSection] = React.useState<string>(initial.Section ?? "");
  const [name, setName] = React.useState(initial.name);
  const [description, setDescription] = React.useState(
    initial.description ?? "",
  );
  const [imageUrl, setImageUrl] = React.useState(initial.imageUrl ?? "");
  const [isVegetarian, setIsVegetarian] = React.useState(initial.isVegetarian);
  const [isVegan, setIsVegan] = React.useState(initial.isVegan);
  const [isSpicy, setIsSpicy] = React.useState(initial.isSpicy);
  const [isGlutenFree, setIsGlutenFree] = React.useState(initial.isGlutenFree);
  const [isAvailable, setIsAvailable] = React.useState(initial.isAvailable);
  const [displayOrder, setDisplayOrder] = React.useState(initial.displayOrder);
  const [pending, startTransition] = React.useTransition();

  const redirectTo = `/business/workspace/${workspaceSlug}/teams/${teamSlug}/menu`;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Pas de blocage sur l'absence de section : le plat peut être créé
    // avec Section = "" et assigné plus tard.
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

  const selectValue = section === "" ? NO_SECTION : section;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="item-section">Section</Label>
        <Select
          value={selectValue}
          onValueChange={(v) => setSection(v === NO_SECTION ? "" : v)}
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
            Aucune section active. Vous pourrez en créer une et l&apos;assigner
            à ce plat plus tard.
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            Vous pouvez laisser « Non assignée » et choisir une section plus
            tard.
          </p>
        )}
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

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="item-image">Image URL (optionnel)</Label>
        <Input
          id="item-image"
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://…"
        />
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
