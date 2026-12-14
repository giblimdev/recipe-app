/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-tabs.tsx
tag :            ["component", "team", "tabs", "navigation", "client"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Barre d'onglets de navigation contextuelle d'une équipe.
                 Les <Link> sont statiques (basés sur wslug/tslug reçus en
                 props) et restent prérendus. L'état actif est délégué à
                 ActiveTabIndicator, enveloppé de <Suspense>, pour éviter
                 l'erreur "usePathname() outside <Suspense>" sur les routes
                 dynamiques.

flow:            params (wslug, tslug) → basePath → TABS.map → <Link href=…>
                 <Suspense> → <ActiveTabIndicator href={…} /> (client, feuille)
                 Next.js prérend les liens, streame l'indicateur actif.

ecosystem:       Team = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-tabs.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/active-tab-indicator.tsx",
                 ]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/active-tab-indicator.tsx",
                  "@/lib/utils"]
imports:         ["react",
                  "next/link",
                  "next/navigation",
                  "@/lib/utils",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/active-tab-indicator"]
exports:         ["TeamTabs"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/layout.tsx"]

userStories:     ["*en tant qu'utilisateur je veux accéder aux recettes, ingrédients et membres d'une team depuis n'importe quelle page de cette team",
                  "*en tant qu'utilisateur je veux voir quel onglet de team est actif"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import { Suspense } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ActiveTabIndicator } from "./active-tab-indicator";

type TeamTabsProps = {
  wslug: string;
  tslug: string;
};

type TabDef = {
  segment: string;
  label: string;
};

const TABS: readonly TabDef[] = [
  { segment: "", label: "Vue d'ensemble" },
  { segment: "/recipe", label: "Recettes" },
  { segment: "/recipe/ingredients", label: "Ingrédients" },
  { segment: "/team", label: "Membres" },
  { segment: "/settings", label: "Paramètres" },
] as const;

export function TeamTabs({ wslug, tslug }: TeamTabsProps) {
  const basePath = `/business/workspace/${wslug}/teams/${tslug}`;

  return (
    <nav
      className="flex gap-1 overflow-x-auto border-b"
      aria-label="Navigation de l'équipe"
    >
      {TABS.map((tab) => {
        const href = `${basePath}${tab.segment}`;
        return (
          <Link
            key={tab.segment || "overview"}
            href={href}
            className={cn(
              "relative whitespace-nowrap border-b-2 border-transparent px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
            )}
          >
            {tab.label}
            <Suspense fallback={null}>
              <ActiveTabIndicator href={href} isRoot={tab.segment === ""} />
            </Suspense>
          </Link>
        );
      })}
    </nav>
  );
}