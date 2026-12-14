/*
path :           components/workspace/TeamForm.tsx
tag :            ["team", "component", "form", "crud", "workspace", "slug"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Formulaire client de création / édition d'une Team.
                 Le slug n'est PAS éditable : il est généré côté serveur à
                 partir du name. Un aperçu live (slugify(name)) est affiché
                 en lecture seule pour donner du feedback à l'utilisateur.
flow:            TeamForm({ mode, workspaceId, workspaceSlug, initial }) →
                 onSubmit → payload sans slug → createTeam | updateTeam →
                 toast → router.push(`/business/workspace/${workspaceSlug}/teams`).
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/app/actions/team/createTeam.ts",
                  "@/app/actions/team/updateTeam.ts",
                  "@/lib/validations/workspace",
                  "@/lib/utils/slug"]
imports:         ["react", "next/navigation", "@/components/ui/button",
                  "@/components/ui/input", "@/components/ui/label",
                  "@/components/ui/textarea",
                  "@/components/ui/select",
                  "@/lib/validations/workspace",
                  "@/lib/utils/slug",
                  "@/app/actions/team/createTeam",
                  "@/app/actions/team/updateTeam", "sonner"]
exports:         ["TeamForm", "TeamFormProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/new/page.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[teamId]/edit/page.tsx"]

userStories:     ["*en tant que je veux créer ou éditer une équipe",
                  "*en tant que je veux que le slug soit généré automatiquement"]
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
import type { CreateTeamInput } from "@/lib/validations/workspace";
import { slugify } from "@/lib/utils/slug";
import { createTeam } from "@/app/actions/team/createTeam";
import { updateTeam } from "@/app/actions/team/updateTeam";
import { toast } from "sonner";

export type TeamFormProps =
  | {
      mode: "create";
      workspaceId: string;
      workspaceSlug: string;
      initial?: undefined;
    }
  | {
      mode: "edit";
      workspaceId: string;
      workspaceSlug: string;
      initial: { id: string; slug: string } & Omit<
        CreateTeamInput,
        "workspaceId" | "slug"
      >;
    };

export function TeamForm({
  workspaceId,
  workspaceSlug,
  ...rest
}: TeamFormProps) {
  const router = useRouter();
  const initial =
    rest.mode === "edit"
      ? rest.initial
      : {
          name: "",
          description: null as string | null,
          displayOrder: 0,
          status: "ACTIVE" as CreateTeamInput["status"],
        };

  const [name, setName] = React.useState(initial.name);
  const [description, setDescription] = React.useState(
    initial.description ?? "",
  );
  const [displayOrder, setDisplayOrder] = React.useState(initial.displayOrder);
  const [status, setStatus] = React.useState(initial.status);
  const [pending, startTransition] = React.useTransition();

  // Aperçu live du slug (non éditable, valeur finale décidée côté serveur).
  const slugPreview = React.useMemo(() => slugify(name) || "equipe", [name]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    startTransition(async () => {
      const payload = {
        workspaceId,
        name: name.trim(),
        description: description.trim() === "" ? null : description.trim(),
        displayOrder: Number(displayOrder) || 0,
        status,
        // ⚠️ pas de slug ici : généré côté serveur
      };

      const result =
        rest.mode === "create"
          ? await createTeam(payload)
          : await updateTeam({ id: rest.initial.id, ...payload });

      if (result.ok) {
        toast.success("Équipe enregistrée");
        router.push(`/business/workspace/${workspaceSlug}/teams`);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="team-name">Nom</Label>
        <Input
          id="team-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="ex. Marketing Digital"
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="team-slug-preview">Slug (généré automatiquement)</Label>
        <Input
          id="team-slug-preview"
          value={slugPreview}
          readOnly
          disabled
          aria-describedby="team-slug-help"
          className="font-mono"
        />
        <p id="team-slug-help" className="text-xs text-muted-foreground">
          Généré à partir du nom. Unique dans le workspace (suffixe
          <code className="mx-1 rounded bg-muted px-1">-2</code>,
          <code className="mx-1 rounded bg-muted px-1">-3</code>… en cas de
          collision).
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="team-description">Description (optionnel)</Label>
        <Textarea
          id="team-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="team-order">Ordre d&apos;affichage</Label>
        <Input
          id="team-order"
          type="number"
          min={0}
          value={displayOrder}
          onChange={(e) => setDisplayOrder(Number(e.target.value))}
          aria-describedby="team-order-help"
        />
        <p id="team-order-help" className="text-xs text-muted-foreground">
          Nombre plus petit = affiché en premier.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="team-status">Statut</Label>
        <Select
          value={status}
          onValueChange={(v) => setStatus(v as CreateTeamInput["status"])}
        >
          <SelectTrigger id="team-status">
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
          onClick={() =>
            router.push(`/business/workspace/${workspaceSlug}/teams`)
          }
          disabled={pending}
        >
          Annuler
        </Button>
      </div>
    </form>
  );
}
