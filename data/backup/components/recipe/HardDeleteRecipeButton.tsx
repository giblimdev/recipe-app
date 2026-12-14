/*
path :           components/recipe/HardDeleteRecipeButton.tsx
tag :            ["recipe", "component", "hard-delete", "ui"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton client de suppression définitive (corbeille uniquement).
flow:            onClick → hardDeleteRecipe({ id }) → toast.
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/app/actions/recipe/hardDeleteRecipe.ts"]
imports:         ["react", "@/components/ui/button",
                  "@/app/actions/recipe/hardDeleteRecipe", "sonner"]
exports:         ["HardDeleteRecipeButton", "HardDeleteRecipeButtonProps"]
useBy:           ["@/app/(app)/business/reciepe/trash/page.tsx"]

userStories:     ["*en tant que je veux supprimer définitivement une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { hardDeleteRecipe } from "@/app/actions/recipe/hardDeleteRecipe";
import { toast } from "sonner";

export type HardDeleteRecipeButtonProps = { id: string };

export function HardDeleteRecipeButton({ id }: HardDeleteRecipeButtonProps) {
  const [pending, startTransition] = React.useTransition();

  const handleClick = () => {
    startTransition(async () => {
      const result = await hardDeleteRecipe({ id });
      if (result.ok) toast.success("Recette supprimée définitivement");
      else toast.error(result.error);
    });
  };

  return (
    <Button
      type="button"
      variant="destructive"
      size="sm"
      disabled={pending}
      onClick={handleClick}
    >
      {pending ? "…" : "Supprimer définitivement"}
    </Button>
  );
}