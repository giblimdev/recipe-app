/*
path :           components/workspace/WorkspaceForm.tsx
tag :            ["workspace", "component", "form", "crud", "tenant"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Formulaire client de création / édition d'un Workspace.
                 "use client" requis : état local + Server Action.
flow:            WorkspaceForm({ mode, initial }) → onSubmit →
                 createWorkspace | updateWorkspace → toast → redirect.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/app/actions/workspace/createWorkspace.ts",
                  "@/app/actions/workspace/updateWorkspace.ts",
                  "@/lib/validations/workspace"]
imports:         ["react", "next/navigation", "@/components/ui/button",
                  "@/components/ui/input", "@/components/ui/label",
                  "@/components/ui/textarea",
                  "@/components/ui/select",
                  "@/lib/validations/workspace",
                  "@/app/actions/workspace/createWorkspace",
                  "@/app/actions/workspace/updateWorkspace", "sonner"]
exports:         ["WorkspaceForm", "WorkspaceFormProps"]
useBy:           ["@/app/(app)/business/workspace/new/page.tsx",
                  "@/app/(app)/business/workspace/[id]/edit/page.tsx"]

userStories:     ["*en tant que je veux créer ou éditer un workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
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
import type { CreateWorkspaceInput } from "@/lib/validations/workspace";
import { createWorkspace } from "@/app/actions/workspace/createWorkspace";
import { updateWorkspace } from "@/app/actions/workspace/updateWorkspace";
import { toast } from "sonner";

export type WorkspaceFormProps =
  | { mode: "create"; initial?: undefined }
  | {
      mode: "edit";
      initial: { id: string } & CreateWorkspaceInput;
    };

export function WorkspaceForm(props: WorkspaceFormProps) {
  const router = useRouter();
  const initial =
    props.mode === "edit"
      ? props.initial
      : {
          name: "",
          slug: "",
          description: null as string | null,
          status: "ACTIVE" as CreateWorkspaceInput["status"],
        };

  const [name, setName] = React.useState(initial.name);
  const [slug, setSlug] = React.useState(initial.slug);
  const [description, setDescription] = React.useState(
    initial.description ?? "",
  );
  const [status, setStatus] = React.useState(initial.status);
  const [pending, startTransition] = React.useTransition();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    startTransition(async () => {
      const payload = {
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim() === "" ? null : description.trim(),
        status,
      };

      const result =
        props.mode === "create"
          ? await createWorkspace(payload)
          : await updateWorkspace({ id: props.initial.id, ...payload });

      if (result.ok) {
        toast.success("Workspace enregistré");
        router.push("/business/workspace");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="ws-name">Nom</Label>
        <Input
          id="ws-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="ex. Mon entreprise"
          aria-describedby="ws-name-help"
          required
        />
        <p id="ws-name-help" className="text-xs text-muted-foreground">
          Nom affiché à l&apos;utilisateur. 120 caractères max.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="ws-slug">Slug</Label>
        <Input
          id="ws-slug"
          value={slug}
          onChange={(e) => setSlug(e.target.value.toLowerCase())}
          placeholder="ex. mon-entreprise"
          aria-describedby="ws-slug-help"
          required
        />
        <p id="ws-slug-help" className="text-xs text-muted-foreground">
          Identifiant URL unique. Minuscules, chiffres et tirets.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="ws-description">Description (optionnel)</Label>
        <Textarea
          id="ws-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="Courte description de l'espace de travail"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="ws-status">Statut</Label>
        <Select
          value={status}
          onValueChange={(v) =>
            setStatus(v as CreateWorkspaceInput["status"])
          }
        >
          <SelectTrigger id="ws-status">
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
          onClick={() => router.push("/business/workspace")}
          disabled={pending}
        >
          Annuler
        </Button>
      </div>
    </form>
  );
}