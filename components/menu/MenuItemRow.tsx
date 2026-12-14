/*
path :           components/menu/MenuItemRow.tsx
tag :            ["menu", "item", "component", "row", "ui", "uber-eats",
                  "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Ligne compacte d'un MenuItem, style Uber Eats : image
                 carrée à gauche, nom + description au centre, badges
                 végé/vegan/épicé/sans gluten, badge dispo/rupture,
                 bouton « Ajouter » visuel (non fonctionnel pour l'instant,
                 prévu pour un futur panier). Palette orange/rouge
                 cohérente avec la page /menu.
flow:            MenuItemRow(props) → div ligne → image/placeholder,
                 nom, description, badges, bouton.
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/components/ui/badge"]
imports:         ["react", "next/link", "@/components/ui/badge"]
exports:         ["MenuItemRow", "MenuItemRowProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/menu/page.tsx"]

userStories:     ["*en tant que je veux voir un plat dans sa catégorie, style Uber Eats"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
import * as React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export type MenuItemRowProps = {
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

// Palette orange/rouge pour le placeholder (déterministe).
const PLACEHOLDER_STYLES = [
  "from-orange-200 to-orange-300 dark:from-orange-800 dark:to-orange-700",
  "from-red-200 to-red-300 dark:from-red-800 dark:to-red-700",
  "from-amber-200 to-amber-300 dark:from-amber-800 dark:to-amber-700",
  "from-rose-200 to-rose-300 dark:from-rose-800 dark:to-rose-700",
];

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function placeholderStyle(name: string, id: string) {
  return PLACEHOLDER_STYLES[hashString(`${name}:${id}`) % PLACEHOLDER_STYLES.length];
}

export function MenuItemRow({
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
}: MenuItemRowProps) {
  const detailHref = `/business/workspace/${workspaceSlug}/teams/${teamSlug}/menu/items/${id}`;
  const placeholder = placeholderStyle(name, id);

  return (
    <div
      className={`group flex items-start gap-3 rounded-xl border bg-background p-3 transition-all hover:border-orange-300 hover:shadow-md dark:hover:border-orange-700 ${
        isAvailable ? "" : "opacity-60"
      }`}
    >
      {/* Image ou placeholder */}
      <Link
        href={detailHref}
        className="shrink-0"
        aria-label={`Voir ${name}`}
      >
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={name}
            className="h-20 w-20 rounded-lg object-cover ring-1 ring-black/5 transition group-hover:ring-2 group-hover:ring-orange-300"
          />
        ) : (
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-lg bg-gradient-to-br text-lg font-bold text-white/90 ${placeholder}`}
            aria-hidden
          >
            {name.slice(0, 2).toUpperCase()}
          </div>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <h4 className="truncate text-sm font-semibold">
            <Link href={detailHref} className="hover:underline">
              {name}
            </Link>
          </h4>
          <Badge
            variant={isAvailable ? "default" : "outline"}
            className={`shrink-0 text-[10px] ${
              isAvailable
                ? "bg-orange-500 text-white hover:bg-orange-600"
                : "border-red-300 text-red-600 dark:border-red-800 dark:text-red-400"
            }`}
          >
            {isAvailable ? "Dispo" : "Rupture"}
          </Badge>
        </div>

        {description ? (
          <p className="line-clamp-2 text-xs text-muted-foreground">
            {description}
          </p>
        ) : null}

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
      </div>

      {/* Bouton « Ajouter » visuel (futur panier) */}
      <div className="shrink-0 self-center">
        <Link
          href={detailHref}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-orange-500 text-white transition hover:bg-orange-600"
          aria-label={`Voir ${name}`}
        >
          <span aria-hidden className="text-lg leading-none">
            +
          </span>
        </Link>
      </div>
    </div>
  );
}