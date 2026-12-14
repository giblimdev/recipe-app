/*
path :           components/menu/MenuItemGridCard.tsx
tag :            ["menu", "item", "component", "grid", "card", "ui"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Tuile de plat pour une grille (carte restaurant). Image
                 en haut (ou placeholder coloré), nom, description courte,
                 badges végé/vegan/épicé/sans gluten, badge dispo/rupture.
flow:            MenuItemGridCard({ item }) → div tuile → image/placeholder,
                 nom, description, badges.
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/components/ui/badge"]
imports:         ["react", "@/components/ui/badge"]
exports:         ["MenuItemGridCard"]
useBy:           ["@/components/menu/MenuCategoryBrowser.tsx"]

userStories:     ["*en tant que je veux voir un plat sous forme de tuile"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import type { BrowserItem } from "@/components/menu/MenuCategoryBrowser";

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

function placeholderStyle(id: string) {
  return PLACEHOLDER_STYLES[hashString(id) % PLACEHOLDER_STYLES.length];
}

export function MenuItemGridCard({ item }: { item: BrowserItem }) {
  const placeholder = placeholderStyle(item.id);

  return (
    <div
      className={`group flex flex-col overflow-hidden rounded-xl border bg-background transition-all hover:-translate-y-0.5 hover:shadow-md ${
        item.isAvailable ? "" : "opacity-70"
      }`}
    >
      {/* Image ou placeholder */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt={item.name}
            className="h-full w-full object-cover transition group-hover:scale-105"
          />
        ) : (
          <div
            className={`flex h-full w-full items-center justify-center bg-gradient-to-br text-2xl font-bold text-white/90 ${placeholder}`}
            aria-hidden
          >
            {item.name.slice(0, 2).toUpperCase()}
          </div>
        )}
        <span
          className={`absolute right-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-medium ${
            item.isAvailable
              ? "bg-orange-500 text-white"
              : "bg-background/90 text-red-600"
          }`}
        >
          {item.isAvailable ? "Dispo" : "Rupture"}
        </span>
      </div>

      {/* Contenu */}
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <h3 className="truncate text-sm font-semibold">{item.name}</h3>
        {item.description ? (
          <p className="line-clamp-2 text-xs text-muted-foreground">
            {item.description}
          </p>
        ) : null}
        <div className="mt-auto flex flex-wrap gap-1 pt-1">
          {item.isVegetarian ? (
            <Badge className="bg-green-500/15 text-green-700 hover:bg-green-500/20 dark:text-green-300 text-[10px]">
              Végé
            </Badge>
          ) : null}
          {item.isVegan ? (
            <Badge className="bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300 text-[10px]">
              Vegan
            </Badge>
          ) : null}
          {item.isSpicy ? (
            <Badge className="bg-red-500/15 text-red-700 hover:bg-red-500/20 dark:text-red-300 text-[10px]">
              🌶️ Épicé
            </Badge>
          ) : null}
          {item.isGlutenFree ? (
            <Badge className="bg-amber-500/15 text-amber-700 hover:bg-amber-500/20 dark:text-amber-300 text-[10px]">
              Sans gluten
            </Badge>
          ) : null}
        </div>
      </div>
    </div>
  );
}