/*
path :           app/superadmin/recipe/IngredientCategory/IngredientCategoryForm.tsx
tag :            ["component", "ingredient-category", "form", "bulk", "json", "tabs", "client"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Formulaire d'administration d'une ou plusieurs catégories
                 d'ingrédients. Deux modes en onglets :
                 - "Formulaire" : RHF + zodResolver(ingredientCategoryUpsertSchema)
                   pour créer/éditer UNE catégorie.
                 - "JSON bulk" : textarea monospace avec validation locale
                   (JSON.parse) puis serveur (bulkIngredientCategoriesSchema).
                 Les deux envoient à upsertIngredientCategoriesAction.
                 Sur succès : router.replace(BASE_PATH) puis router.refresh().
                 Sur échec : affiche l'erreur sans fermer.
                 `initialValues` utilise `Omit<IngredientCategoryRow, "id"> &
                 { id?: string }` pour accepter aussi bien la création
                 (id: undefined) que l'édition (id: string).

flow:            mode + initialValues → tabs (single | json) → submit →
                 upsertIngredientCategoriesAction → succès : replace+refresh ;
                 échec : setError.

ecosystem:       IngredientCategory = [
                   "@/app/superadmin/recipe/IngredientCategory/IngredientCategoryForm.tsx",
                   "@/app/superadmin/recipe/IngredientCategory/actionIngredientCategory.ts",
                   "@/lib/validations/ingredient.ts",
                 ]
relatedFiles:    ["@/app/superadmin/recipe/IngredientCategory/actionIngredientCategory.ts",
                  "@/lib/validations/ingredient.ts",
                  "@/components/ui/button",
                  "@/components/ui/input",
                  "@/components/ui/label",
                  "@/components/ui/textarea"]
imports:         ["react", "next/navigation",
                  "react-hook-form", "@hookform/resolvers/zod", "zod",
                  "lucide-react",
                  "@/components/ui/button",
                  "@/components/ui/input",
                  "@/components/ui/label",
                  "@/components/ui/textarea",
                  "@/lib/utils",
                  "@/lib/validations/ingredient",
                  "@/app/superadmin/recipe/IngredientCategory/actionIngredientCategory"]
exports:         ["IngredientCategoryForm"]
useBy:           ["@/app/superadmin/recipe/IngredientCategory/page.tsx"]

userStories:     ["*en tant que superadmin je veux créer une catégorie via un formulaire",
                  "*en tant que superadmin je veux mettre à jour plusieurs catégories via JSON"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Braces, FileText, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  ingredientCategoryUpsertSchema,
  type IngredientCategoryUpsertInput,
} from "@/lib/validations/ingredient";
import {
  upsertIngredientCategoriesAction,
  type IngredientCategoryRow,
} from "@/app/superadmin/recipe/IngredientCategory/actionIngredientCategory";

const BASE_PATH = "/superadmin/recipe/IngredientCategory";

type FormInput = z.input<typeof ingredientCategoryUpsertSchema>;
type FormOutput = z.output<typeof ingredientCategoryUpsertSchema>;

export type IngredientCategoryFormProps = {
  mode: "create" | "edit";
  // Omit<…, "id"> & { id?: string } accepte :
  //   - mode édition : IngredientCategoryRow (id: string)
  //   - mode création : { id: undefined, … }
  initialValues: Omit<IngredientCategoryRow, "id"> & { id?: string };
};

type Tab = "single" | "json";

export function IngredientCategoryForm({
  mode,
  initialValues,
}: IngredientCategoryFormProps) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("single");
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [jsonValue, setJsonValue] = useState<string>(() =>
    JSON.stringify(
      [
        {
          ...(initialValues.id ? { id: initialValues.id } : {}),
          name: initialValues.name,
          description: initialValues.description,
          displayOrder: initialValues.displayOrder,
        },
      ],
      null,
      2,
    ),
  );
  const [jsonError, setJsonError] = useState<string | null>(null);

  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(ingredientCategoryUpsertSchema),
    defaultValues: {
      id: initialValues.id,
      name: initialValues.name,
      description: initialValues.description,
      displayOrder: initialValues.displayOrder,
    },
    mode: "onBlur",
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const busy = isSubmitting || isPending;

  function close() {
    router.replace(BASE_PATH);
    router.refresh();
  }

  function submitSingle(values: FormOutput) {
    setServerError(null);
    startTransition(async () => {
      const result = await upsertIngredientCategoriesAction([values]);
      if (result.success) {
        close();
      } else {
        setServerError(result.error);
      }
    });
  }

  function submitJson() {
    setJsonError(null);
    setServerError(null);
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonValue);
    } catch (e) {
      setJsonError(e instanceof Error ? e.message : "JSON invalide");
      return;
    }
    startTransition(async () => {
      const result = await upsertIngredientCategoriesAction(parsed);
      if (result.success) {
        close();
      } else {
        setServerError(result.error);
      }
    });
  }

  function formatJson() {
    try {
      const parsed = JSON.parse(jsonValue);
      setJsonValue(JSON.stringify(parsed, null, 2));
      setJsonError(null);
    } catch (e) {
      setJsonError(e instanceof Error ? e.message : "JSON invalide");
    }
  }

  return (
    <section
      aria-label={
        mode === "create" ? "Nouvelle catégorie" : "Éditer la catégorie"
      }
      className="rounded-xl border bg-card p-6 shadow-sm"
    >
      <header className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">
            {mode === "create" ? "Nouvelle catégorie" : "Éditer la catégorie"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {mode === "create"
              ? "Créer une nouvelle catégorie ou coller un lot JSON."
              : "Mettre à jour les champs de la catégorie."}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border bg-muted/30 p-1">
          <button
            type="button"
            onClick={() => setTab("single")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              tab === "single"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <FileText className="h-3.5 w-3.5" />
            Formulaire
          </button>
          <button
            type="button"
            onClick={() => setTab("json")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              tab === "json"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Braces className="h-3.5 w-3.5" />
            JSON bulk
          </button>
        </div>
      </header>

      {serverError && (
        <div
          role="alert"
          className="mb-4 rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {serverError}
        </div>
      )}

      {tab === "single" ? (
        <form
          onSubmit={handleSubmit(submitSingle)}
          className="flex flex-col gap-4"
          noValidate
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label htmlFor="name">Nom</Label>
              <Input
                id="name"
                {...register("name")}
                aria-invalid={errors.name ? true : undefined}
                className={cn(errors.name && "border-destructive")}
              />
              {errors.name?.message && (
                <p role="alert" className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="displayOrder">Ordre</Label>
              <Input
                id="displayOrder"
                type="number"
                inputMode="numeric"
                min={0}
                {...register("displayOrder", {
                  setValueAs: (v) =>
                    v === "" || v == null ? undefined : Number(v),
                })}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" rows={2} {...register("description")} />
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="ghost"
              onClick={close}
              disabled={busy}
            >
              <X className="h-4 w-4" />
              Annuler
            </Button>
            <Button type="submit" disabled={busy}>
              <Save className="h-4 w-4" />
              {busy ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="json">JSON</Label>
            <Textarea
              id="json"
              rows={14}
              spellCheck={false}
              value={jsonValue}
              onChange={(e) => {
                setJsonValue(e.target.value);
                setJsonError(null);
              }}
              className="font-mono text-xs"
              aria-invalid={jsonError ? true : undefined}
            />
            {jsonError && (
              <p role="alert" className="text-xs text-destructive">
                {jsonError}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="ghost"
              onClick={close}
              disabled={busy}
            >
              <X className="h-4 w-4" />
              Annuler
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={formatJson}
              disabled={busy}
            >
              <Braces className="h-4 w-4" />
              Formater
            </Button>
            <Button type="button" onClick={submitJson} disabled={busy}>
              <Save className="h-4 w-4" />
              {busy ? "Envoi…" : "Valider le JSON"}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
