/*
path :           components/menu/MenuForm.tsx
tag :            ["menu", "component", "form", "crud", "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Formulaire client de création / édition d'un Menu (la carte
                 d'un restaurant). Champs : name, description, displayOrder,
                 status. En mode create, le workspaceId et le teamId sont
                 fournis par la page ; en mode edit, l'id du menu est ajouté.
flow:            MenuForm({ mode, workspaceId, teamId, workspaceSlug,
                 teamSlug, initial }) → onSubmit → payload sans slug →
                 createMenu | updateMenu → toast → router.push(menu).
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/app/actions/menu/createMenu.ts",
                  "@/app/actions/menu/updateMenu.ts",
                  "@/lib/validations/menu"]
imports:         ["react", "next/navigation", "@/components/ui/button",
                  "@/components/ui/input", "@/components/ui/label",
                  "@/components/ui/textarea",
                  "@/components/ui/select",
                  "@/lib/validations/menu",
                  "@/app/actions/menu/createMenu",
                  "@/app/actions/menu/updateMenu", "sonner"]
exports:         ["MenuForm", "MenuFormProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/new/page.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/[menuId]/edit/page.tsx"]

userStories:     ["*en tant que je veux créer ou éditer une carte"]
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
import type { CreateMenuInput } from "@/lib/validations/menu";
import { createMenu } from "@/app/actions/menu/createMenu";
import { updateMenu } from "@/app/actions/menu/updateMenu";
import { toast } from "sonner";

type Status = CreateMenuInput["status"];

export type MenuFormProps =
  | {
      mode: "create";
      workspaceId: string;
      teamId: string;
      workspaceSlug: string;
      teamSlug: string;
      initial?: undefined;
    }
  | {
      mode: "edit";
      workspaceId: string;
      teamId: string;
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

export function MenuForm({
  workspaceId,
  teamId,
  workspaceSlug,
  teamSlug,
  ...rest
}: MenuFormProps) {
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
  const [description, setDescription] = React.useState(
    initial.description ?? "",
  );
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
        name: name.trim(),
        description: description.trim() === "" ? null : description.trim(),
        displayOrder: Number(displayOrder) || 0,
        status,
      };

      const result =
        rest.mode === "create"
          ? await createMenu(payload)
          : await updateMenu({ id: rest.initial.id, ...payload });

      if (result.ok) {
        toast.success("Carte enregistrée");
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
        <Label htmlFor="menu-name">Nom de la carte</Label>
        <Input
          id="menu-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="ex. Carte du midi"
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="menu-description">Description (optionnel)</Label>
        <Textarea
          id="menu-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="menu-order">Ordre d&apos;affichage</Label>
        <Input
          id="menu-order"
          type="number"
          min={0}
          value={displayOrder}
          onChange={(e) => setDisplayOrder(Number(e.target.value))}
          aria-describedby="menu-order-help"
        />
        <p id="menu-order-help" className="text-xs text-muted-foreground">
          Nombre plus petit = affiché en premier.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="menu-status">Statut</Label>
        <Select value={status} onValueChange={(v) => setStatus(v as Status)}>
          <SelectTrigger id="menu-status">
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
