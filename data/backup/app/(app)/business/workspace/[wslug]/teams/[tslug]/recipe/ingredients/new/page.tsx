/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/new/page.tsx
tag :            ["page", "ingredient", "create", "server"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page de création d'ingrédient. Résout le contexte, fetch les
                 listes d'allergènes et catégories (globales), rend
                 IngredientForm mode="create" avec ces options.

flow:            params → resolveRecipeContext → Promise.all([allergens,
                 categories]) → <IngredientForm mode="create" />.

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-form.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/allergen.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/IngredientCategory.ts"]
imports:         ["next/link",
                  "@/components/ui/button",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/allergen",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/IngredientCategory",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-form"]
exports:         ["default"]
useBy:           []

userStories:     ["*en tant qu'utilisateur je veux créer un ingrédient de référence"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { resolveRecipeContext } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe";
import { listAllergensAction } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/allergen";
import { listCategoriesAction } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/IngredientCategory";
import { IngredientForm } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-form";

type PageProps = { params: Promise<{ wslug: string; tslug: string }> };

export default async function NewIngredientPage({ params }: PageProps) {
  const { wslug, tslug } = await params;
  await resolveRecipeContext(wslug, tslug);

  const [allergens, categories] = await Promise.all([
    listAllergensAction(),
    listCategoriesAction(),
  ]);

  const basePath = `/business/workspace/${wslug}/teams/${tslug}/recipe/ingredients`;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Nouvel ingrédient</h1>
          <p className="text-sm text-muted-foreground">
            Renseignez les informations et associez les allergènes et catégories.
          </p>
        </div>
        <Button variant="ghost" render={<Link href={basePath} />}>← Retour</Button>
      </header>

      <IngredientForm
        mode="create"
        wslug={wslug}
        tslug={tslug}
        allergens={allergens.map((a) => ({
          id: a.id,
          name: a.name,
          description: a.description,
          displayOrder: a.displayOrder,
        }))}
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          description: c.description,
          displayOrder: c.displayOrder,
        }))}
      />
    </div>
  );
}