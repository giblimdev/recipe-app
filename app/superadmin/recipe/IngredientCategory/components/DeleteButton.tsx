/*
path :           app/superadmin/recipe/IngredientCategory/components/DeleteButton.tsx
tag :            ["component", "ingredient-category", "delete", "client"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton de suppression d'une catégorie d'ingrédient avec
                 confirmation native (window.confirm). Appelle
                 deleteIngredientCategoryAction, affiche une erreur via alert
                 si la suppression échoue (par ex. catégorie utilisée par des
                 ingrédients → P2003 → message explicite renvoyé par l'action),
                 sinon revalidate + router.refresh.

flow:            click → confirm → startTransition →
                 deleteIngredientCategoryAction → succès : router.refresh ;
                 échec : alert(error).

ecosystem:       IngredientCategory = [
                   "@/app/superadmin/recipe/IngredientCategory/components/DeleteButton.tsx",
                   "@/app/superadmin/recipe/IngredientCategory/actionIngredientCategory.ts",
                 ]
relatedFiles:    ["@/app/superadmin/recipe/IngredientCategory/actionIngredientCategory.ts",
                  "@/components/ui/button"]
imports:         ["react", "next/navigation", "lucide-react",
                  "@/components/ui/button",
                  "@/app/superadmin/recipe/IngredientCategory/actionIngredientCategory"]
exports:         ["DeleteButton"]
useBy:           ["@/app/superadmin/recipe/IngredientCategory/page.tsx"]

userStories:     ["*en tant que superadmin je veux supprimer une catégorie inutilisée"]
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
import { deleteIngredientCategoryAction } from "@/app/superadmin/recipe/IngredientCategory/actionIngredientCategory";

type DeleteButtonProps = {
  id: string;
  name: string;
};

export function DeleteButton({ id, name }: DeleteButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    const ok = window.confirm(
      `Supprimer la catégorie « ${name} » ? Cette action est irréversible.`,
    );
    if (!ok) return;

    startTransition(async () => {
      const result = await deleteIngredientCategoryAction(id);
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