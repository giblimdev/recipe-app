/*
path :           components/allergen/AllergensView.tsx
tag :            ["allergen", "view", "client", "orchestrator", "list", "grid", "crud"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue client orchestrant le référentiel allergènes : en-tête
                 (BusinessPageHeader + bouton "Ajouter" qui ouvre FormAllergen
                 en mode création), barre d'outils (SearchInput + SortSelect
                 + ViewToggle), puis rendu AllergenList ou AllergenGrid avec
                 DnD. Gère aussi la suppression (DeleteDialog). Après chaque
                 action réussie → router.refresh() pour recharger les props
                 du Server Component. Le reorder est délégué à
                 reorderAllergensAction via useSortableState (dans AllergenList
                 / AllergenGrid).

                 Convention : la liste et la grille exposent chacune leur
                 propre DnD (via SortableList / SortableGrid). Le tri auto
                 désactive le DnD visuellement (passé en prop disabled).

flow :           state search/view/sort/modal/deleteTarget →
                 filtered+sorted → AllergenList ou AllergenGrid →
                 actions → router.refresh().

ecosystem :      Allergen = [
                   "@/actions/allergen/actions.ts",
                   "@/app/superadmin/allergens/page.tsx",
                   "@/app/superadmin/layout.tsx",
                   "@/components/allergen/AllergenGrid.tsx",
                   "@/components/allergen/AllergenJsonManager.tsx",
                   "@/components/allergen/AllergenList.tsx",
                   "@/components/allergen/AllergensView.tsx",
                   "@/components/allergen/FormAllergen.tsx",
                   "@/lib/allergen/queries.ts",
                   "@/lib/allergen/schemas.ts",
                   "@/lib/allergen/service.ts",
                   "@/lib/allergen/types.ts",
                 ]
relatedFiles :   ["@/components/allergen/AllergenList.tsx", "@/components/allergen/AllergenGrid.tsx", "@/components/allergen/FormAllergen.tsx", "@/components/shared/DeleteDialog.tsx"]
imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "lucide-react",
                   "@/components/shared/BusinessPageHeader",
                   "@/components/shared/SearchInput",
                   "@/components/shared/SortSelect",
                   "@/components/shared/ViewToggle",
                   "@/components/shared/EmptyState",
                   "@/components/shared/DeleteDialog",
                   "@/components/ui/button",
                   "@/components/allergen/AllergenList",
                   "@/components/allergen/AllergenGrid",
                   "@/components/allergen/FormAllergen",
                   "@/actions/allergen/actions",
                   "@/lib/allergen/types",
                 ]
exports :        ["AllergensView", "AllergensViewProps"]
useBy :          ["@/app/superadmin/allergens/page.tsx"]

userStories :    ["*en tant que super admin je veux orchestrer toutes les actions sur les allergènes depuis une seule vue",
                  "*en tant qu'utilisateur je veux rechercher/trier/basculer liste-grille et voir l'état vide"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";
// "use client" requis : state UI (search/sort/view/modal/delete) + navigation.

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { BusinessPageHeader } from "@/components/shared/BusinessPageHeader";
import { SearchInput } from "@/components/shared/SearchInput";
import { SortSelect, type SortOption } from "@/components/shared/SortSelect";
import { ViewToggle, type ViewMode } from "@/components/shared/ViewToggle";
import { EmptyState } from "@/components/shared/EmptyState";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import { Button } from "@/components/ui/button";
import { AllergenList } from "@/components/allergen/AllergenList";
import { AllergenGrid } from "@/components/allergen/AllergenGrid";
import { FormAllergen } from "@/components/allergen/FormAllergen";
import { deleteAllergenAction } from "@/actions/allergen/actions";
import type { AllergenRow } from "@/lib/allergen/types";

type SortKey = "manual" | "name" | "created" | "updated";

const SORT_OPTIONS: SortOption[] = [
  { value: "manual", label: "Ordre manuel" },
  { value: "name", label: "Nom (A→Z)" },
  { value: "created", label: "Créé récemment" },
  { value: "updated", label: "Modifié récemment" },
];

export type AllergensViewProps = {
  allergens: AllergenRow[];
};

type ModalState =
  | { open: false }
  | { open: true; mode: "create" }
  | { open: true; mode: "edit"; allergen: AllergenRow };

export function AllergensView({ allergens }: AllergensViewProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [view, setView] = useState<ViewMode>("list");
  const [sort, setSort] = useState<SortKey>("manual");
  const [modal, setModal] = useState<ModalState>({ open: false });
  const [deleteTarget, setDeleteTarget] = useState<AllergenRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = allergens;
    if (q) {
      list = list.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          (a.description ?? "").toLowerCase().includes(q),
      );
    }
    if (sort === "manual") {
      return [...list].sort(
        (a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name, "fr"),
      );
    }
    const sorted = [...list];
    switch (sort) {
      case "name":
        sorted.sort((a, b) => a.name.localeCompare(b.name, "fr"));
        break;
      case "created":
        sorted.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
        break;
      case "updated":
        sorted.sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        );
        break;
    }
    return sorted;
  }, [allergens, search, sort]);

  const dndDisabled = sort !== "manual" || search.trim().length > 0;

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const result = await deleteAllergenAction(deleteTarget.id);
    setDeleting(false);
    setDeleteTarget(null);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }
    toast.success(`Allergène « ${deleteTarget.name} » supprimé.`);
    router.refresh();
  }

  function handleModalSuccess() {
    setModal({ open: false });
    router.refresh();
  }

  return (
    <div className="flex flex-col">
      <BusinessPageHeader
        title="Allergènes"
        description="Référentiel global des allergènes (14 allergènes INCO + personnalisés)."
        breadcrumb={[
          { label: "Superadmin", href: "/superadmin" },
          { label: "Allergènes" },
        ]}
        actions={
          <Button
            type="button"
            onClick={() => setModal({ open: true, mode: "create" })}
            className="h-11 w-full sm:w-auto"
          >
            <Plus className="mr-2 size-4" aria-hidden="true" />
            Ajouter
          </Button>
        }
      />

      <div className="flex flex-col gap-3 p-4 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            value={search}
            onValueChange={setSearch}
            placeholder="Rechercher un allergène…"
            className="sm:flex-1"
          />
          <div className="flex items-center gap-2">
            <SortSelect
              options={SORT_OPTIONS}
              value={sort}
              onChange={(v) => setSort(v as SortKey)}
              showAutoBadge
            />
            <ViewToggle
              storageKey="allergens:view"
              value={view}
              onChange={setView}
            />
          </div>
        </div>

        {dndDisabled && (
          <p
            role="status"
            className="rounded-md border border-muted bg-muted/40 px-3 py-2 text-xs text-muted-foreground"
          >
            {search.trim().length > 0
              ? "Recherche active : le réordonnancement manuel est désactivé."
              : "Tri automatique actif : sélectionnez « Ordre manuel » pour réorganiser."}
          </p>
        )}

        {filtered.length === 0 ? (
          <EmptyState
            title={
              allergens.length === 0 ? "Aucun allergène" : "Aucun résultat"
            }
            description={
              allergens.length === 0
                ? "Ajoutez le premier allergène ou importez un JSON depuis le formulaire."
                : "Aucun allergène ne correspond à votre recherche."
            }
            action={
              allergens.length === 0 ? (
                <Button
                  type="button"
                  onClick={() => setModal({ open: true, mode: "create" })}
                  className="h-11"
                >
                  Ajouter un allergène
                </Button>
              ) : undefined
            }
          />
        ) : view === "grid" ? (
          <AllergenGrid
            allergens={filtered}
            dndDisabled={dndDisabled}
            onEdit={(a) => setModal({ open: true, mode: "edit", allergen: a })}
            onDelete={setDeleteTarget}
            onReordered={() => router.refresh()}
          />
        ) : (
          <AllergenList
            allergens={filtered}
            dndDisabled={dndDisabled}
            onEdit={(a) => setModal({ open: true, mode: "edit", allergen: a })}
            onDelete={setDeleteTarget}
            onReordered={() => router.refresh()}
          />
        )}
      </div>

      <FormAllergen
        open={modal.open}
        onOpenChange={(o) => !o && setModal({ open: false })}
        mode={modal.open && modal.mode === "edit" ? "edit" : "create"}
        allergen={modal.open && modal.mode === "edit" ? modal.allergen : undefined}
        onSuccess={handleModalSuccess}
      />

      <DeleteDialog
        open={deleteTarget !== null}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        resourceName={deleteTarget?.name ?? ""}
        resourceType="cet allergène"
        dependencyCount={deleteTarget?.ingredientCount ?? 0}
        dependencyLabel="ingrédient(s) utilisant cet allergène"
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}