/*
path :           components/workspace/WorkspaceForm.tsx
tag :            ["workspace", "component", "form", "crud", "tenant", "onboarding", "slug"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Formulaire client de création / édition d'un Workspace.
                 "use client" requis : état local + Server Action.
                 Le slug est généré automatiquement depuis le nom tant que
                 l'utilisateur ne l'a pas modifié (création uniquement) ;
                 bouton « Régénérer » pour revenir au mode automatique.
                 Props optionnelles redirectTo / cancelHref pour réutiliser
                 le formulaire hors du module business (ex. onboarding).
flow:            WorkspaceForm({ mode, initial, redirectTo?, cancelHref? }) →
                 saisie du nom → slugify → slug (tant que non modifié) →
                 onSubmit → slugify(slug) → createWorkspace | updateWorkspace →
                 toast → redirect (redirectTo ou /business/workspace).
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/app/actions/workspace/createWorkspace.ts",
                  "@/app/actions/workspace/updateWorkspace.ts",
                  "@/lib/validations/workspace",
                  "@/lib/workspace/slugify"]
imports:         ["react", "next/navigation", "@/components/ui/button",
                  "@/components/ui/input", "@/components/ui/label",
                  "@/components/ui/textarea",
                  "@/components/ui/select",
                  "@/lib/validations/workspace",
                  "@/lib/workspace/slugify",
                  "@/app/actions/workspace/createWorkspace",
                  "@/app/actions/workspace/updateWorkspace", "sonner"]
exports:         ["WorkspaceForm", "WorkspaceFormProps"]
useBy:           ["@/app/(app)/business/workspace/new/page.tsx",
                  "@/app/(app)/business/workspace/[id]/edit/page.tsx",
                  "@/app/(public)/onboarding/workspace/page.tsx"]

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
import { slugify } from "@/lib/workspace/slugify";
import { createWorkspace } from "@/app/actions/workspace/createWorkspace";
import { updateWorkspace } from "@/app/actions/workspace/updateWorkspace";
import { toast } from "sonner";

const DEFAULT_REDIRECT_PATH = "/business/workspace";

type WorkspaceFormNavigationProps = {
  /** Destination après enregistrement réussi (défaut : /business/workspace). */
  redirectTo?: string;
  /** Destination du bouton Annuler (défaut : /business/workspace). */
  cancelHref?: string;
};

export type WorkspaceFormProps = WorkspaceFormNavigationProps &
  (
    | { mode: "create"; initial?: undefined }
    | {
        mode: "edit";
        initial: { id: string } & CreateWorkspaceInput;
      }
  );

export function WorkspaceForm(props: WorkspaceFormProps) {
  const router = useRouter();
  const redirectTo = props.redirectTo ?? DEFAULT_REDIRECT_PATH;
  const cancelHref = props.cancelHref ?? DEFAULT_REDIRECT_PATH;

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
  // En édition, le slug existant ne doit jamais être écrasé automatiquement.
  const [slugTouched, setSlugTouched] = React.useState(props.mode === "edit");
  const [description, setDescription] = React.useState(
    initial.description ?? "",
  );
  const [status, setStatus] = React.useState(initial.status);
  const [pending, startTransition] = React.useTransition();

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  };

  const handleSlugChange = (value: string) => {
    setSlugTouched(true);
    setSlug(value.toLowerCase().replace(/\s+/g, "-"));
  };

  const handleRegenerateSlug = () => {
    setSlug(slugify(name));
    setSlugTouched(false);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const finalSlug = slugify(slug);
    if (finalSlug === "") {
      toast.error("Le slug est invalide : saisissez un nom ou un slug.");
      return;
    }

    startTransition(async () => {
      const payload = {
        name: name.trim(),
        slug: finalSlug,
        description: description.trim() === "" ? null : description.trim(),
        status,
      };

      const result =
        props.mode === "create"
          ? await createWorkspace(payload)
          : await updateWorkspace({ id: props.initial.id, ...payload });

      if (result.ok) {
        toast.success("Workspace enregistré");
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
        <Label htmlFor="ws-name">Nom</Label>
        <Input
          id="ws-name"
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder="ex. Mon entreprise"
          aria-describedby="ws-name-help"
          maxLength={120}
          required
        />
        <p id="ws-name-help" className="text-xs text-muted-foreground">
          Nom affiché à l&apos;utilisateur. 120 caractères max.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="ws-slug">Slug</Label>
          {slugTouched && name.trim() !== "" ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs text-primary hover:text-primary"
              onClick={handleRegenerateSlug}
              disabled={pending}
            >
              Régénérer depuis le nom
            </Button>
          ) : (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
              Automatique
            </span>
          )}
        </div>
        <Input
          id="ws-slug"
          value={slug}
          onChange={(e) => handleSlugChange(e.target.value)}
          placeholder="généré depuis le nom"
          aria-describedby="ws-slug-help"
          maxLength={80}
          className="font-mono text-sm"
          required
        />
        <p id="ws-slug-help" className="text-xs text-muted-foreground">
          Identifiant URL unique : <span className="font-mono">/{slug || "…"}</span>
          . Modifiable si besoin.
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

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <Button type="submit" disabled={pending} className="w-full sm:w-auto">
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(cancelHref)}
          disabled={pending}
          className="w-full sm:w-auto"
        >
          Annuler
        </Button>
      </div>
    </form>
  );
}