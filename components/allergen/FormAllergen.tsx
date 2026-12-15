/*
path :           components/allergen/FormAllergen.tsx
tag :            ["allergen", "form", "dialog", "tabs", "client", "rhf", "zod", "json"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Modale de gestion des allergènes à 2 onglets :
                 - Onglet 1 « Individuel » : formulaire RHF (mode create ou
                   edit) → createAllergenAction / updateAllergenAction.
                 - Onglet 2 « JSON » : AllergenJsonManager (import/export
                   bulk).
                 Le Dialog reste ouvert après un import JSON. Fermeture via
                 X ou Esc. En cas de succès → onSuccess().

                 ⚠️ Zéro useEffect pour reset le state. L'état (tab, form,
                 submitting) vit dans FormAllergenInner rendu DANS
                 <DialogContent>. Radix Dialog démonte DialogContent à la
                 fermeture (Presence) → au prochain open, FormAllergenInner
                 remonte frais avec ses defaultValues. La prop `key` sur
                 FormAllergenInner gère le cas où le parent change
                 `allergen` sans fermer le dialog.

                 ⚠️ Un SEUL resolver Zod (createAllergenSchema) est utilisé
                 pour les deux modes : les champs sont identiques et `name`
                 doit être requis même en édition. La distinction create/update
                 se fait UNIQUEMENT sur l'action appelée.

flow :           useForm(createAllergenSchema) → submit →
                 isEdit ? updateAllergenAction(id, values) : createAllergenAction(values)
                 → succès : toast + onSuccess.

ecosystem :      Allergen = [
                   "@/actions/allergen/actions.ts",
                   "@/app/superadmin/allergens/page.tsx",
                   "@/app/superadmin/layout.tsx",
                   "@/components/allergen/AllergenGrid.tsx",
                   "@/components/allergen/AllergenJsonManager.tsx",
                   "@/components/allergen/AllergenList.tsx",
                   "@/components/allergen/AllergensView.tsx",
                   "@/components/allergen/FormAllergen.tsx",
                   "@/lib/allergen/queries.ts",
                   "@/lib/allergen/schemas.ts",
                   "@/lib/allergen/service.ts",
                   "@/lib/allergen/types.ts",
                 ]
relatedFiles :   ["@/components/allergen/AllergenJsonManager.tsx", "@/lib/allergen/schemas.ts", "@/actions/allergen/actions.ts"]
imports :        [
                   "react",
                   "react-hook-form",
                   "@hookform/resolvers/zod",
                   "sonner",
                   "@/components/ui/dialog",
                   "@/components/ui/tabs",
                   "@/components/ui/input",
                   "@/components/ui/textarea",
                   "@/components/ui/button",
                   "@/components/shared/FormField",
                   "@/components/allergen/AllergenJsonManager",
                   "@/lib/allergen/schemas",
                   "@/actions/allergen/actions",
                   "@/lib/allergen/types",
                 ]
exports :        ["FormAllergen", "FormAllergenProps"]
useBy :          ["@/components/allergen/AllergensView.tsx"]

userStories :    ["*en tant que super admin je veux créer/modifier un allergène via un formulaire",
                  "*en tant que super admin je veux importer plusieurs allergènes via JSON sans quitter la modale"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";
// "use client" requis : state onglet + RHF + navigation.

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/shared/FormField";
import { AllergenJsonManager } from "@/components/allergen/AllergenJsonManager";
import {
  createAllergenSchema,
  type CreateAllergenFormValues,
} from "@/lib/allergen/schemas";
import {
  createAllergenAction,
  updateAllergenAction,
} from "@/actions/allergen/actions";
import type { AllergenRow } from "@/lib/allergen/types";

export type FormAllergenProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  allergen?: AllergenRow;
  onSuccess: () => void;
};

type TabKey = "form" | "json";

// ----------------------------------------------------------------------------
// Wrapper : ne porte AUCUN état. Le contenu est monté à l'intérieur de
// <DialogContent> qui est démonté par Radix à la fermeture.
// ----------------------------------------------------------------------------
export function FormAllergen({
  open,
  onOpenChange,
  mode,
  allergen,
  onSuccess,
}: FormAllergenProps) {
  const isEdit = mode === "edit" && allergen !== undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        {/*
          `key` force un remontage frais si le parent change `allergen`
          sans fermer le dialog (ex: passer d'« Arachides » à « Lait »).
          Le cas « fermer puis rouvrir » est déjà couvert par Radix qui
          démonte DialogContent via Presence.
        */}
        <FormAllergenInner
          key={allergen?.id ?? "new"}
          isEdit={isEdit}
          allergen={allergen}
          onOpenChange={onOpenChange}
          onSuccess={onSuccess}
        />
      </DialogContent>
    </Dialog>
  );
}

// ----------------------------------------------------------------------------
// Contenu : porte TOUT l'état local. Remonte à chaque ouverture (ou change-
// ment d'`allergen`) → useState + useForm repartent de zéro sans useEffect.
// ----------------------------------------------------------------------------
function FormAllergenInner({
  isEdit,
  allergen,
  onOpenChange,
  onSuccess,
}: {
  isEdit: boolean;
  allergen?: AllergenRow;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const [tab, setTab] = useState<TabKey>("form");
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<CreateAllergenFormValues>({
    resolver: zodResolver(createAllergenSchema),
    mode: "onChange",
    defaultValues: {
      name: allergen?.name ?? "",
      description: allergen?.description ?? "",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);

    const result =
      isEdit && allergen
        ? await updateAllergenAction(allergen.id, values)
        : await createAllergenAction(values);

    setSubmitting(false);

    if (!result.success) {
      if (result.error.fieldErrors) {
        for (const [field, errors] of Object.entries(result.error.fieldErrors)) {
          form.setError(field as keyof CreateAllergenFormValues, {
            message: errors[0],
          });
        }
      }
      toast.error(result.error.message);
      return;
    }

    toast.success(
      isEdit
        ? `Allergène « ${values.name} » mis à jour.`
        : `Allergène « ${values.name} » créé.`,
    );
    onSuccess();
  });

  const errors = form.formState.errors;

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {isEdit ? `Modifier « ${allergen?.name} »` : "Nouvel allergène"}
        </DialogTitle>
        <DialogDescription>
          Créez ou modifiez un allergène individuellement, ou gérez-les en
          masse via JSON.
        </DialogDescription>
      </DialogHeader>

      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as TabKey)}
        className="mt-2"
      >
        <TabsList className="w-full">
          <TabsTrigger value="form" className="flex-1">
            Individuel
          </TabsTrigger>
          <TabsTrigger value="json" className="flex-1">
            JSON
          </TabsTrigger>
        </TabsList>

        <TabsContent value="form" className="mt-4">
          <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
            <FormField
              htmlFor="allergen-name"
              label="Nom"
              required
              error={errors.name?.message}
            >
              <Input
                id="allergen-name"
                autoFocus
                autoComplete="off"
                disabled={submitting}
                {...form.register("name")}
                className="h-11"
                aria-invalid={errors.name ? true : undefined}
              />
            </FormField>

            <FormField
              htmlFor="allergen-description"
              label="Description"
              hint="Optionnel."
              error={errors.description?.message}
            >
              <Textarea
                id="allergen-description"
                rows={3}
                disabled={submitting}
                {...form.register("description")}
              />
            </FormField>

            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={submitting}
                className="h-11 w-full sm:w-auto"
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={submitting || !form.formState.isValid}
                aria-busy={submitting}
                className="h-11 w-full sm:w-auto"
              >
                {submitting
                  ? "Enregistrement…"
                  : isEdit
                    ? "Enregistrer"
                    : "Créer"}
              </Button>
            </div>
          </form>
        </TabsContent>

        <TabsContent value="json" className="mt-4">
          <AllergenJsonManager onImported={onSuccess} />
        </TabsContent>
      </Tabs>
    </>
  );
}