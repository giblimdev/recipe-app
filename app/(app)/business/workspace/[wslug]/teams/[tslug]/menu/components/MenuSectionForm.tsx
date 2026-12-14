/*
path :           components/menu/MenuSectionForm.tsx
tag :            ["menu", "section", "component", "form", "crud"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Formulaire client de création / édition d'une MenuSection.
                 Champs : name, description, displayOrder, status.
                 Le menuId est fourni par la page.
flow:            MenuSectionForm({ mode, workspaceId, teamId, menuId,
                 workspaceSlug, teamSlug, initial }) → onSubmit →
                 createMenuSection | updateMenuSection → toast → redirect.
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/app/actions/menu/createMenuSection.ts",
                  "@/app/actions/menu/updateMenuSection.ts",
                  "@/lib/validations/menu"]
imports:         ["react", "next/navigation", "@/components/ui/button",
                  "@/components/ui/input", "@/components/ui/label",
                  "@/components/ui/textarea",
                  "@/components/ui/select",
                  "@/lib/validations/menu",
                  "@/app/actions/menu/createMenuSection",
                  "@/app/actions/menu/updateMenuSection", "sonner"]
exports:         ["MenuSectionForm", "MenuSectionFormProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/sections/new/page.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/sections/[sectionId]/edit/page.tsx"]

userStories:     ["*en tant que je veux créer ou éditer une section"]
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
import type { CreateMenuSectionInput } from "@/lib/validations/menu";
import { createMenuSection } from "@/app/actions/menu/createMenuSection";
import { updateMenuSection } from "@/app/actions/menu/updateMenuSection";
import { toast } from "sonner";

type Status = CreateMenuSectionInput["status"];

export type MenuSectionFormProps =
  | {
      mode: "create";
      workspaceId: string;
      teamId: string;
      menuId: string;
      workspaceSlug: string;
      teamSlug: string;
      initial?: undefined;
    }
  | {
      mode: "edit";
      workspaceId: string;
      teamId: string;
      menuId: string;
      workspaceSlug: string;
      teamSlug: string;
      initial: {
        id: string;
        name: string;
        description: string | null;
        displayOrder: number;
        status: Status;
      };
    };

export function MenuSectionForm({
  workspaceId,
  teamId,
  menuId,
  workspaceSlug,
  teamSlug,
  ...rest
}: MenuSectionFormProps) {
  const router = useRouter();
  const initial =
    rest.mode === "edit"
      ? rest.initial
      : {
          name: "",
          description: null as string | null,
          displayOrder: 0,
          status: "ACTIVE" as Status,
        };

  const [name, setName] = React.useState(initial.name);
  const [description, setDescription] = React.useState(initial.description ?? "");
  const [displayOrder, setDisplayOrder] = React.useState(initial.displayOrder);
  const [status, setStatus] = React.useState<Status>(initial.status);
  const [pending, startTransition] = React.useTransition();

  const redirectTo = `/business/workspace/${workspaceSlug}/teams/${teamSlug}/menu`;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    startTransition(async () => {
      const payload = {
        workspaceId,
        teamId,
        menuId,
        name: name.trim(),
        description: description.trim() === "" ? null : description.trim(),
        displayOrder: Number(displayOrder) || 0,
        status,
      };

      const result =
        rest.mode === "create"
          ? await createMenuSection(payload)
          : await updateMenuSection({ id: rest.initial.id, ...payload });

      if (result.ok) {
        toast.success("Section enregistrée");
        router.push(redirectTo);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="section-name">Nom de la section</Label>
        <Input
          id="section-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="ex. Entrées, Plats, Desserts"
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="section-description">Description (optionnel)</Label>
        <Textarea
          id="section-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="section-order">Ordre d&apos;affichage</Label>
        <Input
          id="section-order"
          type="number"
          min={0}
          value={displayOrder}
          onChange={(e) => setDisplayOrder(Number(e.target.value))}
          aria-describedby="section-order-help"
        />
        <p id="section-order-help" className="text-xs text-muted-foreground">
          Nombre plus petit = affiché en premier.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="section-status">Statut</Label>
        <Select value={status} onValueChange={(v) => setStatus(v as Status)}>
          <SelectTrigger id="section-status">
            <SelectValue placeholder="Choisir un statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ACTIVE">Actif</SelectItem>
            <SelectItem value="INACTIVE">Inactif</SelectItem>
            <SelectItem value="ARCHIVED">Archivé</SelectItem>
          </SelectContent>
        </Select>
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