/*
path :           components/menu/MenuSectionRow.tsx
tag :            ["menu", "section", "category", "component", "row",
                  "crud", "ui"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Ligne de gestion d'une MenuSection (catégorie) :
                 nom, description, nombre de plats, boutons Éditer
                 (vers /menu/sections/[sectionId]/edit) et Supprimer
                 (softDeleteMenuSection → status ARCHIVED + plats en
                 rupture).
flow:            MenuSectionRow(props) → div → nom, description,
                 compteur, boutons Éditer / Supprimer.
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/components/ui/button",
                  "@/app/actions/menu/softDeleteMenuSection"]
imports:         ["react", "next/link", "@/components/ui/button",
                  "@/app/actions/menu/softDeleteMenuSection", "sonner"]
exports:         ["MenuSectionRow", "MenuSectionRowProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/categories/page.tsx"]

userStories:     ["*en tant que je veux éditer ou supprimer une catégorie"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
"use client";

import * as React from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { softDeleteMenuSection } from "@/app/actions/menu/softDeleteMenuSection";
import { toast } from "sonner";

export type MenuSectionRowProps = {
  workspaceSlug: string;
  teamSlug: string;
  menuId: string;
  id: string;
  name: string;
  description: string | null;
  itemsCount: number;
};

export function MenuSectionRow({
  workspaceSlug,
  teamSlug,
  menuId,
  id,
  name,
  description,
  itemsCount,
}: MenuSectionRowProps) {
  const [deleted, setDeleted] = React.useState(false);
  const [pending, startTransition] = React.useTransition();

  const base = `/business/workspace/${workspaceSlug}/teams/${teamSlug}/menu`;
  const editHref = `${base}/sections/${id}/edit`;

  const handleDelete = () => {
    if (
      !window.confirm(
        `Supprimer la catégorie « ${name} » ?\n\nLes ${itemsCount} plat(s) de cette catégorie seront marqués en rupture.`,
      )
    ) {
      return;
    }
    startTransition(async () => {
      const result = await softDeleteMenuSection({ id });
      if (result.ok) {
        setDeleted(true);
        toast.success("Catégorie supprimée");
      } else {
        toast.error(result.error);
      }
    });
  };

  if (deleted) {
    return (
      <div className="rounded-lg border border-dashed bg-muted/30 p-3 text-xs text-muted-foreground">
        « {name} » a été supprimée.
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background p-3">
      <div className="min-w-0">
        <h3 className="truncate text-sm font-semibold">{name}</h3>
        {description ? (
          <p className="line-clamp-1 text-xs text-muted-foreground">
            {description}
          </p>
        ) : null}
        <p className="text-xs text-muted-foreground">
          {itemsCount} plat{itemsCount > 1 ? "s" : ""}
        </p>
      </div>
      <div className="flex shrink-0 gap-1.5">
        <Link
          href={editHref}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Éditer
        </Link>
        <button
          type="button"
          onClick={handleDelete}
          disabled={pending}
          className={buttonVariants({ variant: "destructive", size: "sm" })}
        >
          {pending ? "…" : "Supprimer"}
        </button>
      </div>
    </div>
  );
}