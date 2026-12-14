/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/new/page.tsx
tag :            ["page", "recipe", "create", "server"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page de création de recette. Thin wrapper autour de
                 RecipeForm (client) : résout le contexte, rend le formulaire
                 avec les slugs pour les Server Actions. Le bouton "Retour"
                 est un <Link> stylé avec buttonVariants (pas <Button>) :
                 la navigation reste sémantiquement un lien, ce qui évite
                 l'avertissement Base UI nativeButton et permet le
                 préchargement Next.js.

flow:            params → resolveRecipeContext → <RecipeForm mode="create" />.

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe.ts"]
imports:         ["next/link",
                  "@/components/ui/button",
                  "@/lib/utils",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form"]
exports:         ["default"]
useBy:           []

userStories:     ["*en tant qu'utilisateur je veux créer une recette complète"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { resolveRecipeContext } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe";
import { RecipeForm } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form";

type PageProps = { params: Promise<{ wslug: string; tslug: string }> };

export default async function NewRecipePage({ params }: PageProps) {
  const { wslug, tslug } = await params;
  await resolveRecipeContext(wslug, tslug);

  const basePath = `/business/workspace/${wslug}/teams/${tslug}/recipe`;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Nouvelle recette</h1>
          <p className="text-sm text-muted-foreground">
            Renseignez les informations, les ingrédients et les étapes.
          </p>
        </div>
        <Link
          href={basePath}
          className={cn(buttonVariants({ variant: "ghost" }))}
        >
          ← Retour
        </Link>
      </header>

      <RecipeForm mode="create" wslug={wslug} tslug={tslug} />
    </div>
  );
}
