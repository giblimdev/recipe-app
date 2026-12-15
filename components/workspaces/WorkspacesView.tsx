/*
path :           components/workspaces/WorkspacesView.tsx
tag :            ["workspace", "list", "grid", "client", "search", "sort", "view-toggle"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue client orchestrant la liste des workspaces : en-tête
                 (BusinessPageHeader + bouton Nouveau), barre d'outils
                 (SearchInput + SortSelect + ViewToggle), puis rendu en
                 liste ou en grille de WorkspaceCard. Filtre par nom /
                 description, tri par (updatedAt desc | name A→Z | createdAt
                 desc). Aucun DnD (Workspace n'a pas de displayOrder).
                 EmptyState explicatif avec CTA quand vide ou filtré vide.

flow :           props.workspaces → search/sort/view → filtered →
                 WorkspaceCard (variant=list|grid) ou EmptyState.

ecosystem :      Workspace = [
                   "@/actions/workspaces/actions.ts",
                   "@/app/business/workspaces/[workspaceId]/page.tsx",
                   "@/app/business/workspaces/new/page.tsx",
                   "@/app/business/workspaces/page.tsx",
                   "@/components/workspaces/CreateWorkspaceForm.tsx",
                   "@/components/workspaces/WorkspaceCard.tsx",
                   "@/components/workspaces/WorkspaceDetailView.tsx",
                   "@/components/workspaces/WorkspacesView.tsx",
                   "@/lib/workspaces/queries.ts",
                   "@/lib/workspaces/schemas.ts",
                   "@/lib/workspaces/service.ts",
                   "@/lib/workspaces/types.ts",
                 ]
relatedFiles :   ["@/components/workspaces/WorkspaceCard.tsx", "@/components/shared/BusinessPageHeader.tsx", "@/components/shared/SearchInput.tsx", "@/components/shared/SortSelect.tsx", "@/components/shared/ViewToggle.tsx", "@/components/shared/EmptyState.tsx"]
imports :        ["react", "next/navigation", "lucide-react", "@/components/shared/BusinessPageHeader", "@/components/shared/SearchInput", "@/components/shared/SortSelect", "@/components/shared/ViewToggle", "@/components/shared/EmptyState", "@/components/ui/button", "@/components/workspace/WorkspaceCard", "@/lib/workspace/types"]
exports :        ["WorkspacesView"]
useBy :          ["@/app/business/workspaces/page.tsx"]

userStories :    ["*en tant qu'utilisateur je veux rechercher, trier et basculer entre liste et grille",
                  "*en tant qu'utilisateur je veux un état vide clair avec un CTA"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";
// "use client" requis : state search/sort/view + navigation.

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { BusinessPageHeader } from "@/components/shared/BusinessPageHeader";
import { SearchInput } from "@/components/shared/SearchInput";
import { SortSelect, type SortOption } from "@/components/shared/SortSelect";
import { ViewToggle, type ViewMode } from "@/components/shared/ViewToggle";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { WorkspaceCard } from "@/components/workspaces/WorkspaceCard";
import type { WorkspaceSummary } from "@/lib/workspaces/types";

type SortKey = "recent" | "name" | "created";

const SORT_OPTIONS: SortOption[] = [
  { value: "recent", label: "Modifié récemment" },
  { value: "name", label: "Nom (A→Z)" },
  { value: "created", label: "Créé récemment" },
];

type WorkspacesViewProps = {
  workspaces: WorkspaceSummary[];
};

export function WorkspacesView({ workspaces }: WorkspacesViewProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [view, setView] = useState<ViewMode>("list");
  const [sort, setSort] = useState<SortKey>("recent");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = workspaces;
    if (q) {
      list = list.filter(
        (w) =>
          w.name.toLowerCase().includes(q) ||
          (w.description ?? "").toLowerCase().includes(q),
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
      case "recent":
      default:
        sorted.sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        );
        break;
    }
    return sorted;
  }, [workspaces, search, sort]);

  return (
    <div className="flex flex-col">
      <BusinessPageHeader
        title="Workspaces"
        description="Vos espaces de travail."
        breadcrumb={[
          { label: "Business", href: "/business" },
          { label: "Workspaces" },
        ]}
        actions={
          <Button
            type="button"
            onClick={() => router.push("/business/workspaces/new")}
            className="h-11 w-full sm:w-auto"
          >
            <Plus className="mr-2 size-4" aria-hidden="true" />
            Nouveau
          </Button>
        }
      />

      <div className="flex flex-col gap-3 p-4 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            value={search}
            onValueChange={setSearch}
            placeholder="Rechercher un workspace…"
            className="sm:flex-1"
          />
          <div className="flex items-center gap-2">
            <SortSelect
              options={SORT_OPTIONS}
              value={sort}
              onChange={(v) => setSort(v as SortKey)}
              showAutoBadge={false}
            />
            <ViewToggle
              storageKey="workspaces:view"
              value={view}
              onChange={setView}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title={
              workspaces.length === 0
                ? "Aucun workspace"
                : "Aucun résultat"
            }
            description={
              workspaces.length === 0
                ? "Créez votre premier espace de travail pour commencer."
                : "Aucun workspace ne correspond à votre recherche."
            }
            action={
              workspaces.length === 0 ? (
                <Button
                  type="button"
                  onClick={() => router.push("/business/workspaces/new")}
                  className="h-11"
                >
                  Créer un workspace
                </Button>
              ) : undefined
            }
          />
        ) : view === "grid" ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((w) => (
              <WorkspaceCard key={w.id} workspace={w} variant="grid" />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {filtered.map((w) => (
              <WorkspaceCard key={w.id} workspace={w} variant="list" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}