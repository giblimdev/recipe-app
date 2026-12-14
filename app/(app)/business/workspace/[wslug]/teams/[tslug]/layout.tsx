/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/layout.tsx
tag :            ["layout", "team", "server", "navigation", "suspense"]
projectId:       <UltimateBaseApp>
type:            layout
generic:         false

role:            Layout racine d'une team. Ne lit PAS params directement :
                 il monte TeamLayoutContent sous un <Suspense> pour que
                 Next.js puisse prérendre la coquille statique de la route
                 (exigence Cache Components / Instant Navigations).
                 Le fallback affiche un squelette d'onglets pendant que
                 params se résout et que le contenu streame.

flow:            params (Promise) → <Suspense fallback=…> →
                 <TeamLayoutContent params={params}>{children}</TeamLayoutContent>
                 (le await params se fait dans TeamLayoutContent).

ecosystem:       Team = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/layout.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-layout-content.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-tabs.tsx",
                 ]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-layout-content.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-tabs.tsx"]
imports:         ["react",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-layout-content"]
exports:         ["default"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/page.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir les onglets de ma team sur toutes ses pages sans bloquer le prérendu"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { Suspense } from "react";
import { TeamLayoutContent } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-layout-content";

type TeamLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ wslug: string; tslug: string }>;
};

function TeamLayoutSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-1 border-b pb-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-9 w-24 animate-pulse rounded bg-muted" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded bg-muted/40" />
    </div>
  );
}

export default function TeamLayout({ children, params }: TeamLayoutProps) {
  return (
    <Suspense fallback={<TeamLayoutSkeleton />}>
      <TeamLayoutContent params={params}>{children}</TeamLayoutContent>
    </Suspense>
  );
}
