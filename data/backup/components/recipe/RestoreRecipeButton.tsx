/*
path :           components/recipe/RestoreRecipeButton.tsx
tag :            ["recipe", "component", "restore", "ui"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton client de restauration d'une recette.
flow:            onClick → restoreRecipe({ id }) → toast.
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/app/actions/recipe/restoreRecipe.ts"]
imports:         ["react", "@/components/ui/button",
                  "@/app/actions/recipe/restoreRecipe", "sonner"]
exports:         ["RestoreRecipeButton", "RestoreRecipeButtonProps"]
useBy:           ["@/app/(app)/business/reciepe/trash/page.tsx"]

userStories:     ["*en tant que je veux restaurer une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { restoreRecipe } from "@/app/actions/recipe/restoreRecipe";
import { toast } from "sonner";

export type RestoreRecipeButtonProps = { id: string };

export function RestoreRecipeButton({ id }: RestoreRecipeButtonProps) {
  const [pending, startTransition] = React.useTransition();

  const handleClick = () => {
    startTransition(async () => {
      const result = await restoreRecipe({ id });
      if (result.ok) toast.success("Recette restaurée");
      else toast.error(result.error);
    });
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={handleClick}
    >
      {pending ? "…" : "Restaurer"}
    </Button>
  );
}