/*
path :           app/superadmin/recipe/IngredientCategory/page.tsx
tag :            ["page", "ingredient-category", "superadmin", "server", "blocking-route"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page superadmin de gestion des catégories d'ingrédients.
                 Server Component qui fetch la liste, monte
                 IngredientCategoryTable (tableau + actions) et affiche
                 IngredientCategoryForm quand l'URL contient ?form=new
                 (création) ou ?form=<id> (édition). La liste et la fermeture
                 du formulaire se font via router.replace + router.refresh
                 (pas de state lifting). Le tableau est extrait dans
                 components/Table.tsx pour la réutilisation.

flow:            searchParams.form → listIngredientCategoriesAction →
                 rendu (form si ?form) + IngredientCategoryTable.

ecosystem:       IngredientCategory = [
                   "@/app/superadmin/recipe/IngredientCategory/page.tsx",
                   "@/app/superadmin/recipe/IngredientCategory/actionIngredientCategory.ts",
                   "@/app/superadmin/recipe/IngredientCategory/IngredientCategoryForm.tsx",
                   "@/app/superadmin/recipe/IngredientCategory/components/Table.tsx",
                   "@/app/superadmin/recipe/IngredientCategory/components/DeleteButton.tsx",
                 ]
relatedFiles:    ["@/app/superadmin/recipe/IngredientCategory/actionIngredientCategory.ts",
                  "@/app/superadmin/recipe/IngredientCategory/IngredientCategoryForm.tsx",
                  "@/app/superadmin/recipe/IngredientCategory/components/Table.tsx"]
imports:         ["next/link", "lucide-react",
                  "@/components/ui/button", "@/lib/utils",
                  "@/app/superadmin/recipe/IngredientCategory/actionIngredientCategory",
                  "@/app/superadmin/recipe/IngredientCategory/IngredientCategoryForm",
                  "@/app/superadmin/recipe/IngredientCategory/components/Table"]
exports:         ["default", "instant"]
useBy:           []

userStories:     ["*en tant que superadmin je veux voir toutes les catégories d'ingrédients",
                  "*en tant que superadmin je veux ajouter, éditer ou supprimer une catégorie"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

export const instant = false;

import Link from "next/link";
import { Plus, Tag } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  listIngredientCategoriesAction,
  type IngredientCategoryRow,
} from "@/app/superadmin/recipe/IngredientCategory/actionIngredientCategory";
import { IngredientCategoryForm } from "@/app/superadmin/recipe/IngredientCategory/IngredientCategoryForm";
import { IngredientCategoryTable } from "@/app/superadmin/recipe/IngredientCategory/components/Table";

type PageProps = {
  searchParams: Promise<{ form?: string }>;
};

const BASE_PATH = "/superadmin/recipe/IngredientCategory";

export default async function IngredientCategoryPage({
  searchParams,
}: PageProps) {
  const sp = await searchParams;
  const categories = await listIngredientCategoriesAction();

  const formParam = sp.form;
  const editing: IngredientCategoryRow | undefined =
    formParam && formParam !== "new"
      ? categories.find((c) => c.id === formParam)
      : undefined;
  const formOpen = formParam === "new" || !!editing;

  return (
    <div className="m-10 flex flex-col gap-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-600 to-rose-500 text-white shadow-md">
            <Tag className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Catégories d&apos;ingrédients
            </h1>
            <p className="text-sm text-muted-foreground">
              {categories.length} catégorie{categories.length > 1 ? "s" : ""} de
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
        <IngredientCategoryForm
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

      {categories.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card p-12 text-center">
          <p className="text-sm text-muted-foreground">
            Aucune catégorie pour l&apos;instant. Cliquez sur « Ajouter » pour
            commencer.
          </p>
        </div>
      ) : (
        <IngredientCategoryTable categories={categories} basePath={BASE_PATH} />
      )}
    </div>
  );
}
