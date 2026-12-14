/*
path :           components/menu/MenuCategoryBrowser.tsx
tag :            ["menu", "category", "component", "browser", "ui",
                  "client", "workspace", "team"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Browser catégories/plats. Sidebar de catégories à gauche
                 (sections triées par displayOrder + « Sans catégorie »),
                 grille de plats à droite (items triés par displayOrder).
                 useState pour la sélection : changement instantané, sans
                 rechargement serveur.
flow:            MenuCategoryBrowser({ sections, itemsBySection,
                 uncategorizedKey, uncategorizedLabel }) → useState
                 (activeKey) → sidebar de boutons + grille
                 MenuItemGridCard[].
ecosystem:       Menu = [ ...voir lib/validations/menu.ts... ]
relatedFiles:    ["@/components/menu/MenuItemGridCard"]
imports:         ["react", "@/components/menu/MenuItemGridCard"]
exports:         ["MenuCategoryBrowser", "BrowserSection", "BrowserItem"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/page.tsx"]

userStories:     ["*en tant que je veux parcourir la carte par catégorie",
                  "*en tant que je veux voir les plats d'une catégorie en grille",
                  "*en tant que je veux que catégories et plats suivent displayOrder"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
"use client";

import * as React from "react";
import { MenuItemGridCard } from "@/components/menu/MenuItemGridCard";

export type BrowserSection = {
  id: string;
  name: string;
  description: string | null;
  displayOrder: number;
};

export type BrowserItem = {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  isVegetarian: boolean;
  isVegan: boolean;
  isSpicy: boolean;
  isGlutenFree: boolean;
  isAvailable: boolean;
  displayOrder: number;
};

export type MenuCategoryBrowserProps = {
  sections: BrowserSection[];
  itemsBySection: Record<string, BrowserItem[]>;
  uncategorizedKey: string;
  uncategorizedLabel: string;
};

export function MenuCategoryBrowser({
  sections,
  itemsBySection,
  uncategorizedKey,
  uncategorizedLabel,
}: MenuCategoryBrowserProps) {
  const uncategorizedItems = itemsBySection[uncategorizedKey] ?? [];

  // Sections déjà triées côté serveur, mais on re-trie par sécurité
  // (displayOrder, puis nom alphabétique en cas d'égalité).
  const sortedSections = React.useMemo(
    () =>
      [...sections].sort(
        (a, b) =>
          a.displayOrder - b.displayOrder || a.name.localeCompare(b.name),
      ),
    [sections],
  );

  const keys: { key: string; label: string; count: number }[] = [
    ...sortedSections.map((s) => ({
      key: s.name,
      label: s.name,
      count: (itemsBySection[s.name] ?? []).length,
    })),
  ];
  if (uncategorizedItems.length > 0) {
    keys.push({
      key: uncategorizedKey,
      label: uncategorizedLabel,
      count: uncategorizedItems.length,
    });
  }

  const defaultKey = React.useMemo(() => {
    const firstNonEmpty = keys.find((k) => k.count > 0);
    return firstNonEmpty?.key ?? keys[0]?.key ?? uncategorizedKey;
  }, [keys, uncategorizedKey]);

  const [activeKey, setActiveKey] = React.useState<string>(defaultKey);

  const activeSection = sortedSections.find((s) => s.name === activeKey);
  const activeItems = React.useMemo(() => {
    const list = itemsBySection[activeKey] ?? [];
    return [...list].sort(
      (a, b) =>
        a.displayOrder - b.displayOrder || a.name.localeCompare(b.name),
    );
  }, [itemsBySection, activeKey]);

  const activeLabel =
    activeKey === uncategorizedKey
      ? uncategorizedLabel
      : activeSection?.name ?? activeKey;
  const activeDescription =
    activeKey === uncategorizedKey
      ? "Plats sans catégorie ou avec une catégorie inconnue."
      : activeSection?.description ?? null;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-[240px_1fr]">
      {/* Sidebar des catégories */}
      <aside className="md:sticky md:top-4 md:self-start">
        <nav
          aria-label="Catégories"
          className="flex flex-row gap-1.5 overflow-x-auto rounded-xl border bg-muted/30 p-2 md:flex-col md:overflow-visible"
        >
          {keys.map((k) => {
            const isActive = k.key === activeKey;
            return (
              <button
                key={k.key}
                type="button"
                onClick={() => setActiveKey(k.key)}
                className={`inline-flex shrink-0 items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${
                  isActive
                    ? "bg-orange-500 text-white shadow-sm"
                    : "bg-background text-foreground hover:bg-orange-500/10"
                }`}
              >
                <span className="truncate font-medium">{k.label}</span>
                <span
                  className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {k.count}
                </span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Grille des plats */}
      <section className="flex flex-col gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            {activeLabel}
          </h2>
          {activeDescription ? (
            <p className="text-xs text-muted-foreground">
              {activeDescription}
            </p>
          ) : null}
          <p className="text-xs text-muted-foreground">
            {activeItems.length} plat{activeItems.length > 1 ? "s" : ""}
          </p>
        </div>

        {activeItems.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-muted/20 p-6 text-center text-sm text-muted-foreground">
            Aucun plat dans cette catégorie.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 md:grid-cols-3">
            {activeItems.map((item) => (
              <MenuItemGridCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}