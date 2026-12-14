/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/components/delete-button.tsx
tag :            ["component", "ingredient", "delete", "client"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton de suppression d'un ingrédient avec confirmation
                 native (window.confirm). Appelle deleteIngredientAction,
                 affiche une erreur via alert si la suppression échoue,
                 sinon router.refresh() pour rafraîchir la table.
                 Confirmation explicite car un ingrédient peut être référencé
                 par des recettes (onDelete: SetNull → l'ingrédient est retiré
                 des RecipeIngredient mais la recette garde le nom copié).

flow:            click → confirm → startTransition → deleteIngredientAction
                 → succès : router.refresh() ; échec : alert(error).

ecosystem:       Ingredient = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/components/delete-button.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts",
                 ]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts",
                  "@/components/ui/button"]
imports:         ["react", "next/navigation", "lucide-react",
                  "@/components/ui/button",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo"]
exports:         ["DeleteButton"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux supprimer un ingrédient de référence"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteIngredientAction } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo";

type DeleteButtonProps = {
  wslug: string;
  tslug: string;
  id: string;
  name: string;
};

export function DeleteButton({ wslug, tslug, id, name }: DeleteButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    const ok = window.confirm(
      `Supprimer l'ingrédient « ${name} » ? Cette action est irréversible. Les recettes qui l'utilisent garderont le nom copié mais perdront le lien vers le référentiel.`,
    );
    if (!ok) return;

    startTransition(async () => {
      const result = await deleteIngredientAction(wslug, tslug, id);
      if (result.success) {
        router.refresh();
      } else {
        window.alert(result.error);
      }
    });
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={handleClick}
      disabled={isPending}
      aria-label={`Supprimer ${name}`}
      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
    >
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}