/*
path :           components/menu-item/MenuItemDetails.tsx
tag :            ["menu-item", "detail", "view", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue lecture seule d'un article. Sections :
                 - Général (nom, description, image)
                 - Classification (catégorie, recette liée)
                 - Caractéristiques (5 booléens en badges)
                 - Métadonnées (id, dates)

                 ⚠️ Pas de prix/status/alt (absents du schéma).
                 Utilisé dans une page dédiée OPTIONNELLE (Phase 9 §
                 MenuItemDetails = "si page dédiée activée"). Pour l'instant
                 aucune page dédiée n'est créée — le composant est prêt
                 à être utilisé.

userStories :    ["*en tant qu'utilisateur je veux voir le détail d'un article"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import Image from "next/image";
import {
  Leaf,
  Flame,
  WheatOff,
  Ban,
  CheckCircle2,
  ImageIcon,
  BookOpen,
  ChefHat,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { MenuItemRow } from "@/lib/menu-item/types";

export type MenuItemDetailsProps = {
  item: MenuItemRow;
  categoryName: string;
  recipeTitle?: string | null;
};

function formatDate(d: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);
}

export function MenuItemDetails({
  item,
  categoryName,
  recipeTitle,
}: MenuItemDetailsProps) {
  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Général
        </h2>
        <div className="flex gap-4">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
            {item.imageUrl ? (
              <Image
                src={item.imageUrl}
                alt={item.name}
                width={80}
                height={80}
                className="h-full w-full object-cover"
                unoptimized
              />
            ) : (
              <ImageIcon className="h-6 w-6 text-muted-foreground" />
            )}
          </div>
          <dl className="flex-1">
            <dt className="text-xs uppercase text-muted-foreground">Nom</dt>
            <dd className="mt-1 text-sm font-medium">{item.name}</dd>
            <dt className="mt-3 text-xs uppercase text-muted-foreground">
              Description
            </dt>
            <dd className="mt-1 text-sm">
              {item.description ?? (
                <span className="italic text-muted-foreground">Aucune</span>
              )}
            </dd>
          </dl>
        </div>
      </section>

      <section className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Classification
        </h2>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Catégorie de menu
            </dt>
            <dd className="mt-1 text-sm">{categoryName}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Recette liée
            </dt>
            <dd className="mt-1 text-sm">
              {item.recipeId && recipeTitle ? (
                <span className="inline-flex items-center gap-1">
                  <ChefHat className="h-3 w-3" /> {recipeTitle}
                </span>
              ) : (
                <Badge variant="secondary" className="text-xs">
                  <BookOpen className="mr-1 h-3 w-3" /> Sans recette
                </Badge>
              )}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Caractéristiques
        </h2>
        <div className="flex flex-wrap gap-1">
          {item.isVegetarian && (
            <Badge variant="outline">
              <Leaf className="mr-1 h-3 w-3" /> Végétarien
            </Badge>
          )}
          {item.isVegan && <Badge variant="outline">Vegan</Badge>}
          {item.isSpicy && (
            <Badge variant="outline">
              <Flame className="mr-1 h-3 w-3" /> Épicé
            </Badge>
          )}
          {item.isGlutenFree && (
            <Badge variant="outline">
              <WheatOff className="mr-1 h-3 w-3" /> Sans gluten
            </Badge>
          )}
          {item.isAvailable ? (
            <Badge variant="default">
              <CheckCircle2 className="mr-1 h-3 w-3" /> Disponible
            </Badge>
          ) : (
            <Badge variant="destructive">
              <Ban className="mr-1 h-3 w-3" /> Indisponible
            </Badge>
          )}
        </div>
      </section>

      <section className="rounded-lg border p-4">
        <h2 className="mb-3 text-sm font-medium uppercase text-muted-foreground">
          Métadonnées
        </h2>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <dt className="text-xs uppercase text-muted-foreground">ID</dt>
            <dd className="mt-1 font-mono text-xs break-all">{item.id}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Créé le
            </dt>
            <dd className="mt-1 text-sm">{formatDate(item.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-muted-foreground">
              Modifié le
            </dt>
            <dd className="mt-1 text-sm">{formatDate(item.updatedAt)}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}