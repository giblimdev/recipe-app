/*
path :           components/ingredient/DeleteIngredientButton.tsx
tag :            ["ingredient", "component", "delete", "soft-delete", "ui"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton client de soft delete d'un Ingredient.
                 "use client" requis : appelle une Server Action.
flow:            onClick → softDeleteIngredient({ id }) → toast.
ecosystem:       Ingredient = [ ...voir lib/validations/ingredient.ts... ]
relatedFiles:    ["@/app/actions/ingredient/softDeleteIngredient.ts",
                  "@/components/ui/button"]
imports:         ["react", "@/components/ui/button",
                  "@/app/actions/ingredient/softDeleteIngredient", "sonner"]
exports:         ["DeleteIngredientButton", "DeleteIngredientButtonProps"]
useBy:           ["@/app/(app)/business/reciepe/ingredients/page.tsx"]

userStories:     ["*en tant que je veux mettre un ingrédient à la corbeille"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { softDeleteIngredient } from "@/app/actions/ingredient/softDeleteIngredient";
import { toast } from "sonner";

export type DeleteIngredientButtonProps = {
  id: string;
};

export function DeleteIngredientButton({ id }: DeleteIngredientButtonProps) {
  const [pending, startTransition] = React.useTransition();

  const handleClick = () => {
    startTransition(async () => {
      const result = await softDeleteIngredient({ id });
      if (result.ok) toast.success("Ingrédient mis à la corbeille");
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