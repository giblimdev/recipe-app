/*
path :           components/menu/MenuItemCard.tsx
tag :            ["menu", "item", "component", "card", "ui", "crud"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Carte d'affichage d'un MenuItem (plat). Palette colorée
                 déterministe (même couleur pour un même plat), image ou
                 placeholder, badges végé/vegan/épicé/sans gluten,
                 disponibilité (toggle client), actions complètes :
                 Voir / Éditer / Marquer en rupture / Remettre à la carte /
                 Supprimer (soft delete). Image et nom sont cliquables
                 vers la page détail.
flow:            MenuItemCard(props) → div colorée → image cliquable,
                 nom cliquable, description, badges, boutons.
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/components/ui/button", "@/components/ui/badge",
                  "@/app/actions/menu/toggleMenuItemAvailability",
                  "@/app/actions/menu/softDeleteMenuItem"]
imports:         ["react", "next/link", "@/components/ui/button",
                  "@/components/ui/badge",
                  "@/app/actions/menu/toggleMenuItemAvailability",
                  "@/app/actions/menu/softDeleteMenuItem", "sonner"]
exports:         ["MenuItemCard", "MenuItemCardProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/page.tsx"]

userStories:     ["*en tant que je veux voir un plat dans sa section",
                  "*en tant que je veux consulter la fiche d'un plat",
                  "*en tant que je veux éditer, mettre en rupture ou supprimer un plat"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
"use client";

import * as React from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toggleMenuItemAvailability } from "@/app/actions/menu/toggleMenuItemAvailability";
import { softDeleteMenuItem } from "@/app/actions/menu/softDeleteMenuItem";
import { toast } from "sonner";

export type MenuItemCardProps = {
  workspaceSlug: string;
  teamSlug: string;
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

// Palette déterministe — même couleur pour un même plat (name + id).
const CARD_STYLES = [
  {
    card: "from-sky-50 to-sky-100/40 border-sky-200 dark:from-sky-950/40 dark:to-sky-900/20 dark:border-sky-800/60",
    accent: "bg-sky-500",
    placeholder: "from-sky-200 to-sky-300 dark:from-sky-800 dark:to-sky-700",
  },
  {
    card: "from-emerald-50 to-emerald-100/40 border-emerald-200 dark:from-emerald-950/40 dark:to-emerald-900/20 dark:border-emerald-800/60",
    accent: "bg-emerald-500",
    placeholder:
      "from-emerald-200 to-emerald-300 dark:from-emerald-800 dark:to-emerald-700",
  },
  {
    card: "from-violet-50 to-violet-100/40 border-violet-200 dark:from-violet-950/40 dark:to-violet-900/20 dark:border-violet-800/60",
    accent: "bg-violet-500",
    placeholder:
      "from-violet-200 to-violet-300 dark:from-violet-800 dark:to-violet-700",
  },
  {
    card: "from-amber-50 to-amber-100/40 border-amber-200 dark:from-amber-950/40 dark:to-amber-900/20 dark:border-amber-800/60",
    accent: "bg-amber-500",
    placeholder:
      "from-amber-200 to-amber-300 dark:from-amber-800 dark:to-amber-700",
  },
  {
    card: "from-rose-50 to-rose-100/40 border-rose-200 dark:from-rose-950/40 dark:to-rose-900/20 dark:border-rose-800/60",
    accent: "bg-rose-500",
    placeholder:
      "from-rose-200 to-rose-300 dark:from-rose-800 dark:to-rose-700",
  },
  {
    card: "from-cyan-50 to-cyan-100/40 border-cyan-200 dark:from-cyan-950/40 dark:to-cyan-900/20 dark:border-cyan-800/60",
    accent: "bg-cyan-500",
    placeholder:
      "from-cyan-200 to-cyan-300 dark:from-cyan-800 dark:to-cyan-700",
  },
  {
    card: "from-fuchsia-50 to-fuchsia-100/40 border-fuchsia-200 dark:from-fuchsia-950/40 dark:to-fuchsia-900/20 dark:border-fuchsia-800/60",
    accent: "bg-fuchsia-500",
    placeholder:
      "from-fuchsia-200 to-fuchsia-300 dark:from-fuchsia-800 dark:to-fuchsia-700",
  },
  {
    card: "from-lime-50 to-lime-100/40 border-lime-200 dark:from-lime-950/40 dark:to-lime-900/20 dark:border-lime-800/60",
    accent: "bg-lime-500",
    placeholder:
      "from-lime-200 to-lime-300 dark:from-lime-800 dark:to-lime-700",
  },
];

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function cardStyle(name: string, id: string) {
  return CARD_STYLES[hashString(`${name}:${id}`) % CARD_STYLES.length];
}

export function MenuItemCard({
  workspaceSlug,
  teamSlug,
  id,
  name,
  description,
  imageUrl,
  isVegetarian,
  isVegan,
  isSpicy,
  isGlutenFree,
  isAvailable,
}: MenuItemCardProps) {
  const [available, setAvailable] = React.useState(isAvailable);
  const [deleted, setDeleted] = React.useState(false);
  const [pendingToggle, startToggle] = React.useTransition();
  const [pendingDelete, startDelete] = React.useTransition();

  const style = cardStyle(name, id);
  const detailHref = `/business/workspace/${workspaceSlug}/teams/${teamSlug}/menu/items/${id}`;
  const editHref = `${detailHref}/edit`;

  const handleToggle = () => {
    startToggle(async () => {
      const result = await toggleMenuItemAvailability({ id });
      if (result.ok) {
        setAvailable(result.isAvailable);
        toast.success(
          result.isAvailable
            ? "Plat remis à la carte"
            : "Plat marqué en rupture",
        );
      } else {
        toast.error(result.error);
      }
    });
  };

  const handleDelete = () => {
    if (!window.confirm(`Supprimer « ${name} » de la carte ?`)) return;
    startDelete(async () => {
      const result = await softDeleteMenuItem({ id });
      if (result.ok) {
        setDeleted(true);
        toast.success("Plat retiré de la carte");
      } else {
        toast.error(result.error);
      }
    });
  };

  if (deleted) {
    return (
      <div className="rounded-lg border border-dashed bg-muted/30 p-3 text-xs text-muted-foreground">
        « {name} » a été retiré de la carte.
      </div>
    );
  }

  return (
    <div
      className={`group relative flex items-start gap-3 overflow-hidden rounded-xl border bg-gradient-to-br p-3 transition-all hover:-translate-y-0.5 hover:shadow-md ${style.card}`}
    >
      {/* Barre d'accent gauche */}
      <span
        aria-hidden
        className={`absolute inset-y-0 left-0 w-1 ${style.accent}`}
      />

      {/* Image ou placeholder coloré — cliquable vers le détail */}
      <Link href={detailHref} className="shrink-0" aria-label={`Voir ${name}`}>
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={name}
            className="h-20 w-20 rounded-lg object-cover ring-1 ring-black/5 transition group-hover:ring-2 group-hover:ring-foreground/20"
          />
        ) : (
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-lg bg-gradient-to-br text-xs font-medium text-white/80 transition group-hover:brightness-105 ${style.placeholder}`}
            aria-hidden
          >
            {name.slice(0, 2).toUpperCase()}
          </div>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {/* Nom cliquable + badge dispo */}
        <div className="flex items-start justify-between gap-2">
          <h4 className="truncate text-sm font-semibold">
            <Link href={detailHref} className="hover:underline">
              {name}
            </Link>
          </h4>
          <Badge
            variant={available ? "default" : "outline"}
            className="shrink-0 text-[10px]"
          >
            {available ? "Dispo" : "Rupture"}
          </Badge>
        </div>

        {/* Description */}
        {description ? (
          <p className="line-clamp-2 text-xs text-muted-foreground">
            {description}
          </p>
        ) : null}

        {/* Badges caractéristiques */}
        <div className="flex flex-wrap gap-1">
          {isVegetarian ? (
            <Badge className="bg-green-500/15 text-green-700 hover:bg-green-500/20 dark:text-green-300 text-[10px]">
              Végé
            </Badge>
          ) : null}
          {isVegan ? (
            <Badge className="bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300 text-[10px]">
              Vegan
            </Badge>
          ) : null}
          {isSpicy ? (
            <Badge className="bg-red-500/15 text-red-700 hover:bg-red-500/20 dark:text-red-300 text-[10px]">
              🌶️ Épicé
            </Badge>
          ) : null}
          {isGlutenFree ? (
            <Badge className="bg-amber-500/15 text-amber-700 hover:bg-amber-500/20 dark:text-amber-300 text-[10px]">
              Sans gluten
            </Badge>
          ) : null}
        </div>

        {/* Actions */}
        <div className="mt-1 flex flex-wrap gap-1.5">
          <Link
            href={detailHref}
            className={buttonVariants({ variant: "default", size: "sm" })}
          >
            Voir
          </Link>
          <Link
            href={editHref}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Éditer
          </Link>
          <button
            type="button"
            onClick={handleToggle}
            disabled={pendingToggle || pendingDelete}
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            {pendingToggle
              ? "…"
              : available
                ? "Marquer en rupture"
                : "Remettre à la carte"}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={pendingToggle || pendingDelete}
            className={buttonVariants({ variant: "destructive", size: "sm" })}
          >
            {pendingDelete ? "…" : "Supprimer"}
          </button>
        </div>
      </div>
    </div>
  );
}
