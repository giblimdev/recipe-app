/*
path :           components/menu/MenuSectionCard.tsx
tag :            ["menu", "section", "component", "card", "ui"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Carte d'affichage d'une section de menu avec ses plats.
                 Gère aussi la section virtuelle « Non assignés »
                 (section.id === "" et section.name === "") : pas de lien
                 Éditer, titre « Non assignés », bouton + Plat sans
                 ?section=.
flow:            MenuSectionCard({ section, items, workspaceSlug,
                 teamSlug }) → Card → titre, description, liste
                 MenuItemCard, actions.
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/components/ui/card", "@/components/ui/button",
                  "@/components/menu/MenuItemCard"]
imports:         ["react", "next/link", "@/components/ui/card",
                  "@/components/ui/button", "@/components/menu/MenuItemCard"]
exports:         ["MenuSectionCard", "MenuSectionCardProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/page.tsx"]

userStories:     ["*en tant que je veux voir les plats d'une section"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
import * as React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { MenuItemCard } from "@/components/menu/MenuItemCard";

export type MenuSectionCardItem = {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  isVegetarian: boolean;
  isVegan: boolean;
  isSpicy: boolean;
  isGlutenFree: boolean;
  isAvailable: boolean;
};

export type MenuSectionCardProps = {
  workspaceSlug: string;
  teamSlug: string;
  section: {
    id: string;
    name: string;
    description: string | null;
  };
  items: MenuSectionCardItem[];
};

export function MenuSectionCard({
  workspaceSlug,
  teamSlug,
  section,
  items,
}: MenuSectionCardProps) {
  const base = `/business/workspace/${workspaceSlug}/teams/${teamSlug}/menu`;
  const isVirtual = section.id === "";
  const displayName = isVirtual ? "Non assignés" : section.name;
  const newItemHref = isVirtual
    ? `${base}/items/new`
    : `${base}/items/new?section=${encodeURIComponent(section.name)}`;
  const editSectionHref = isVirtual ? null : `${base}/sections/${section.id}/edit`;

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="min-w-0">
          <CardTitle className="text-base">{displayName}</CardTitle>
          {section.description ? (
            <p className="mt-1 text-xs text-muted-foreground">
              {section.description}
            </p>
          ) : null}
          <p className="mt-1 text-xs text-muted-foreground">
            {items.length} plat{items.length > 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <Link href={newItemHref} className={buttonVariants({ size: "sm" })}>
            + Plat
          </Link>
          {editSectionHref ? (
            <Link
              href={editSectionHref}
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              Éditer
            </Link>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Aucun plat dans cette section.
          </p>
        ) : (
          items.map((item) => (
            <MenuItemCard
              key={item.id}
              workspaceSlug={workspaceSlug}
              teamSlug={teamSlug}
              id={item.id}
              name={item.name}
              description={item.description}
              imageUrl={item.imageUrl}
              isVegetarian={item.isVegetarian}
              isVegan={item.isVegan}
              isSpicy={item.isSpicy}
              isGlutenFree={item.isGlutenFree}
              isAvailable={item.isAvailable}
            />
          ))
        )}
      </CardContent>
    </Card>
  );
}