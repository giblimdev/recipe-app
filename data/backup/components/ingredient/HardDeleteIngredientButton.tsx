/*
path :           components/ingredient/HardDeleteIngredientButton.tsx
tag :            ["ingredient", "component", "hard-delete", "ui"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton client de suppression définitive (corbeille uniquement).
flow:            onClick → hardDeleteIngredient({ id }) → toast.
ecosystem:       Ingredient = [ ...voir lib/validations/ingredient.ts... ]
relatedFiles:    ["@/app/actions/ingredient/hardDeleteIngredient.ts"]
imports:         ["react", "@/components/ui/button",
                  "@/app/actions/ingredient/hardDeleteIngredient", "sonner"]
exports:         ["HardDeleteIngredientButton",
                  "HardDeleteIngredientButtonProps"]
useBy:           ["@/app/(app)/business/reciepe/ingredients/trash/page.tsx"]

userStories:     ["*en tant que je veux supprimer définitivement un ingrédient"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { hardDeleteIngredient } from "@/app/actions/ingredient/hardDeleteIngredient";
import { toast } from "sonner";

export type HardDeleteIngredientButtonProps = {
  id: string;
};

export function HardDeleteIngredientButton({
  id,
}: HardDeleteIngredientButtonProps) {
  const [pending, startTransition] = React.useTransition();

  const handleClick = () => {
    startTransition(async () => {
      const result = await hardDeleteIngredient({ id });
      if (result.ok) toast.success("Ingrédient supprimé définitivement");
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