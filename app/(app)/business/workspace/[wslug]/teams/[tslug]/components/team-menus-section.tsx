/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-menus-section.tsx
tag :            ["component", "menu", "team", "crud", "client",
                  "selection", "delete", "soft-delete"]
projectId:       <UltimateBaseApp>
type :           component
generic:         false

role:            Section « Menus » du détail d'une team. Affiche la liste
                 des menus sous forme de cartes avec, pour chacune :
                 - bouton Sélectionner (état client local, ring
                   d'activation, aria-pressed — pas d'effet serveur) ;
                 - lien Éditer (vers /menu/[menuId]/edit) ;
                 - bouton Supprimer (softDeleteMenu → statut ARCHIVED,
                   confirmation window.confirm, état local `deleted`
                   pour éviter un flash après router.refresh()).
                 En en-tête : bouton « + Nouveau menu » vers /menu/new.
                 Empty state si aucun menu. Tokens shadcn uniquement,
                 mobile first.
flow:            TeamMenusSection({ workspaceSlug, teamSlug, menus }) →
                 useState(selectedId) + useState(deleted Set) +
                 useState(deletingId) → menus.map(menu) → carte avec
                 3 boutons → click Sélectionner → toggle selectedId →
                 click Supprimer → confirm → softDeleteMenu({ id }) →
                 toast + add to `deleted` → router.refresh().
ecosystem:       Team = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/page.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-menus-section.tsx",
                 ]
relatedFiles:    ["@/app/actions/menu/softDeleteMenu"]
imports:         ["react", "next/link", "next/navigation", "lucide-react",
                  "@/components/ui/button", "@/components/ui/badge",
                  "@/lib/utils", "@/app/actions/menu/softDeleteMenu",
                  "sonner"]
exports:         ["TeamMenusSection", "TeamMenusSectionProps", "MenuSummary"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir tous les menus de ma team sur sa page détail",
                  "*en tant qu'utilisateur je veux ajouter un menu sans passer par la page catégories",
                  "*en tant qu'utilisateur je veux éditer ou supprimer un menu directement",
                  "*en tant qu'utilisateur je veux marquer un menu comme « sélectionné » pour me repérer"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Check, Pencil, Plus, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { softDeleteMenu } from "@/app/actions/menu/softDeleteMenu";
import { toast } from "sonner";

export type MenuSummary = {
  id: string;
  name: string;
  description: string | null;
  status: "ACTIVE" | "INACTIVE" | "ARCHIVED";
  sectionCount: number;
  itemCount: number;
};

export type TeamMenusSectionProps = {
  workspaceSlug: string;
  teamSlug: string;
  menus: MenuSummary[];
};

export function TeamMenusSection({
  workspaceSlug,
  teamSlug,
  menus,
}: TeamMenusSectionProps) {
  const router = useRouter();
  const base = `/business/workspace/${workspaceSlug}/teams/${teamSlug}/menu`;

  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [deleted, setDeleted] = React.useState<Set<string>>(new Set());
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [, startTransition] = React.useTransition();

  const visibleMenus = menus.filter((m) => !deleted.has(m.id));

  const handleDelete = (menu: MenuSummary) => {
    if (
      !window.confirm(
        `Supprimer la carte « ${menu.name} » ?\n\nLes sections et plats rattachés resteront en base mais la Carrte ne sera plus affiché.`,
      )
    ) {
      return;
    }
    setDeletingId(menu.id);
    startTransition(async () => {
      const result = await softDeleteMenu({ id: menu.id });
      setDeletingId(null);
      if (result.ok) {
        setDeleted((prev) => new Set(prev).add(menu.id));
        toast.success("Carte supprimé");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <section className="flex flex-col gap-4" aria-label="Menus de la team">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight">Menus</h2>
          <p className="text-xs text-muted-foreground">
            {visibleMenus.length} menu{visibleMenus.length > 1 ? "s" : ""} ·
            Sélectionnez-en une pour la mettre en avant, éditez-la ou
            supprimez-le.
          </p>
        </div>
        <Link
          href={`${base}/new`}
          className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
        >
          <Plus className="h-4 w-4" aria-hidden />
          Nouvelle Carte
        </Link>
      </div>

      {visibleMenus.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-muted/20 p-6 text-center text-sm text-muted-foreground">
          Aucun Carte pour l&apos;instant. Créez le premier avec le bouton{" "}
          <span className="font-medium text-foreground">Nouveau menu</span>.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {visibleMenus.map((menu) => {
            const isSelected = selectedId === menu.id;
            const isDeleting = deletingId === menu.id;
            const isArchived = menu.status === "ARCHIVED";

            return (
              <div
                key={menu.id}
                className={cn(
                  "flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm transition",
                  isSelected
                    ? "border-primary/40 ring-2 ring-primary"
                    : "hover:border-foreground/20",
                  isArchived && "opacity-70",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold">
                      {menu.name}
                    </h3>
                    {menu.description ? (
                      <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                        {menu.description}
                      </p>
                    ) : null}
                  </div>
                  <Badge
                    variant="secondary"
                    className="shrink-0 text-[10px] uppercase"
                  >
                    {menu.status}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="h-3 w-3" aria-hidden />
                    {menu.sectionCount} section
                    {menu.sectionCount > 1 ? "s" : ""}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {menu.itemCount} plat{menu.itemCount > 1 ? "s" : ""}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant={isSelected ? "default" : "outline"}
                    onClick={() => setSelectedId(isSelected ? null : menu.id)}
                    className="gap-1.5"
                    aria-pressed={isSelected}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden />
                    {isSelected ? "Sélectionné" : "Sélectionner"}
                  </Button>
                  <Link
                    href={`${base}/${menu.id}/edit`}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "gap-1.5",
                    )}
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden />
                    Éditer
                  </Link>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(menu)}
                    disabled={isDeleting || isArchived}
                    className="gap-1.5 hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                    {isDeleting
                      ? "Suppression…"
                      : isArchived
                        ? "Archivé"
                        : "Supprimer"}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
