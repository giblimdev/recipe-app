/*
path :           app/superadmin/recipe/Allergen/components/DeleteButton.tsx
tag :            ["component", "allergen", "delete", "client"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton de suppression d'un allergène avec confirmation
                 native (window.confirm). Appelle deleteAllergenAction,
                 affiche une erreur via alert si la suppression échoue
                 (allergène utilisé par des ingrédients → P2003), sinon
                 router.refresh.

flow:            click → confirm → startTransition →
                 deleteAllergenAction → succès : router.refresh ;
                 échec : alert(error).

ecosystem:       Allergen = [
                   "@/app/superadmin/recipe/Allergen/components/DeleteButton.tsx",
                   "@/app/superadmin/recipe/Allergen/actionAllergen.ts",
                 ]
relatedFiles:    ["@/app/superadmin/recipe/Allergen/actionAllergen.ts",
                  "@/components/ui/button"]
imports:         ["react", "next/navigation", "lucide-react",
                  "@/components/ui/button",
                  "@/app/superadmin/recipe/Allergen/actionAllergen"]
exports:         ["DeleteButton"]
useBy:           ["@/app/superadmin/recipe/Allergen/components/Table.tsx"]

userStories:     ["*en tant que superadmin je veux supprimer un allergène inutilisé"]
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
import { deleteAllergenAction } from "@/app/superadmin/recipe/Allergen/actionAllergen";

type DeleteButtonProps = {
  id: string;
  name: string;
};

export function DeleteButton({ id, name }: DeleteButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    const ok = window.confirm(
      `Supprimer l'allergène « ${name} » ? Cette action est irréversible.`,
    );
    if (!ok) return;

    startTransition(async () => {
      const result = await deleteAllergenAction(id);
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