/*
path :           components/recipe/DeleteRecipeButton.tsx
tag :            ["recipe", "component", "delete", "soft-delete", "ui"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton client de soft delete d'une recette.
                 "use client" requis : appelle une Server Action.
flow:            onClick → softDeleteRecipe({ id }) → toast.
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/app/actions/recipe/softDeleteRecipe.ts",
                  "@/components/ui/button"]
imports:         ["react", "@/components/ui/button",
                  "@/app/actions/recipe/softDeleteRecipe", "sonner"]
exports:         ["DeleteRecipeButton", "DeleteRecipeButtonProps"]
useBy:           ["@/app/(app)/business/reciepe/page.tsx"]

userStories:     ["*en tant que je veux mettre une recette à la corbeille"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { softDeleteRecipe } from "@/app/actions/recipe/softDeleteRecipe";
import { toast } from "sonner";

export type DeleteRecipeButtonProps = { id: string };

export function DeleteRecipeButton({ id }: DeleteRecipeButtonProps) {
  const [pending, startTransition] = React.useTransition();

  const handleClick = () => {
    startTransition(async () => {
      const result = await softDeleteRecipe({ id });
      if (result.ok) toast.success("Recette mise à la corbeille");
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
      {pending ? "…" : "Supprimer"}
    </Button>
  );
}