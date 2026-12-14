/*
path :           components/ingredient/RestoreIngredientButton.tsx
tag :            ["ingredient", "component", "restore", "ui"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton client de restauration d'un Ingredient (deletedAt → null).
flow:            onClick → restoreIngredient({ id }) → toast.
ecosystem:       Ingredient = [ ...voir lib/validations/ingredient.ts... ]
relatedFiles:    ["@/app/actions/ingredient/restoreIngredient.ts"]
imports:         ["react", "@/components/ui/button",
                  "@/app/actions/ingredient/restoreIngredient", "sonner"]
exports:         ["RestoreIngredientButton", "RestoreIngredientButtonProps"]
useBy:           ["@/app/(app)/business/reciepe/ingredients/trash/page.tsx"]

userStories:     ["*en tant que je veux restaurer un ingrédient"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { restoreIngredient } from "@/app/actions/ingredient/restoreIngredient";
import { toast } from "sonner";

export type RestoreIngredientButtonProps = {
  id: string;
};

export function RestoreIngredientButton({ id }: RestoreIngredientButtonProps) {
  const [pending, startTransition] = React.useTransition();

  const handleClick = () => {
    startTransition(async () => {
      const result = await restoreIngredient({ id });
      if (result.ok) toast.success("Ingrédient restauré");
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