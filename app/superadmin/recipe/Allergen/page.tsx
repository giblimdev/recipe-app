/*
path :           app/superadmin/recipe/Allergen/page.tsx
tag :            ["page", "allergen", "superadmin", "server", "blocking-route"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page superadmin de gestion des allergènes. Server Component
                 qui fetch la liste, monte AllergenTable (tableau + actions)
                 et affiche AllergenForm quand l'URL contient ?form=new
                 (création) ou ?form=<id> (édition). La liste et la fermeture
                 du formulaire se font via router.replace + router.refresh
                 (pas de state lifting).

flow:            searchParams.form → listAllergensAction →
                 rendu (form si ?form) + AllergenTable.

ecosystem:       Allergen = [
                   "@/app/superadmin/recipe/Allergen/page.tsx",
                   "@/app/superadmin/recipe/Allergen/actionAllergen.ts",
                   "@/app/superadmin/recipe/Allergen/AllergenForm.tsx",
                   "@/app/superadmin/recipe/Allergen/components/Table.tsx",
                   "@/app/superadmin/recipe/Allergen/components/DeleteButton.tsx",
                 ]
relatedFiles:    ["@/app/superadmin/recipe/Allergen/actionAllergen.ts",
                  "@/app/superadmin/recipe/Allergen/AllergenForm.tsx",
                  "@/app/superadmin/recipe/Allergen/components/Table.tsx"]
imports:         ["next/link", "lucide-react",
                  "@/components/ui/button", "@/lib/utils",
                  "@/app/superadmin/recipe/Allergen/actionAllergen",
                  "@/app/superadmin/recipe/Allergen/AllergenForm",
                  "@/app/superadmin/recipe/Allergen/components/Table"]
exports:         ["default", "instant"]
useBy:           []

userStories:     ["*en tant que superadmin je veux voir tous les allergènes",
                  "*en tant que superadmin je veux ajouter, éditer ou supprimer un allergène"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

export const instant = false;

import Link from "next/link";
import { AlertTriangle, Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  listAllergensAction,
  type AllergenRow,
} from "@/app/superadmin/recipe/Allergen/actionAllergen";
import { AllergenForm } from "@/app/superadmin/recipe/Allergen/AllergenForm";
import { AllergenTable } from "@/app/superadmin/recipe/Allergen/components/Table";

type PageProps = {
  searchParams: Promise<{ form?: string }>;
};

const BASE_PATH = "/superadmin/recipe/Allergen";

export default async function AllergenPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const allergens = await listAllergensAction();

  const formParam = sp.form;
  const editing: AllergenRow | undefined =
    formParam && formParam !== "new"
      ? allergens.find((a) => a.id === formParam)
      : undefined;
  const formOpen = formParam === "new" || !!editing;

  return (
    <div className="m-10 flex flex-col gap-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-600 to-amber-500 text-white shadow-md">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Allergènes</h1>
            <p className="text-sm text-muted-foreground">
              {allergens.length} allergène{allergens.length > 1 ? "s" : ""} de
              référence
            </p>
          </div>
        </div>

        <Link
          href={`${BASE_PATH}?form=new`}
          className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
        >
          <Plus className="h-4 w-4" />
          Ajouter
        </Link>
      </header>

      {formOpen && (
        <AllergenForm
          key={editing?.id ?? "new"}
          mode={editing ? "edit" : "create"}
          initialValues={
            editing ?? {
              id: undefined,
              name: "",
              description: null,
              displayOrder: 0,
            }
          }
        />
      )}

      {allergens.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card p-12 text-center">
          <p className="text-sm text-muted-foreground">
            Aucun allergène pour l&apos;instant. Cliquez sur « Ajouter » pour
            commencer.
          </p>
        </div>
      ) : (
        <AllergenTable allergens={allergens} basePath={BASE_PATH} />
      )}
    </div>
  );
}