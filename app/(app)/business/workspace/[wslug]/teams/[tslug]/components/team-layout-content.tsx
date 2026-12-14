/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-layout-content.tsx
tag :            ["component", "team", "layout", "server", "suspense"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Contenu dynamique du layout de team. Reçoit la promesse
                 params et l'awaite à l'intérieur de son propre rendu.
                 Rend la barre d'onglets TeamTabs puis children (page
                 courante). Ce composant est destiné à être monté sous
                 <Suspense> dans le layout parent afin que la coquille
                 statique de la route puisse être prérendue.

flow:            params (Promise) → await → { wslug, tslug } →
                 <TeamTabs wslug tslug /> + children.

ecosystem:       Team = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/layout.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-layout-content.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-tabs.tsx",
                 ]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/layout.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-tabs.tsx"]
imports:         ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-tabs"]
exports:         ["TeamLayoutContent"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/layout.tsx"]

userStories:     ["*en tant que développeur je veux que le layout de team soit prérendable tout en lisant les params de route"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { TeamTabs } from "./team-tabs";

type TeamLayoutContentProps = {
  children: React.ReactNode;
  params: Promise<{ wslug: string; tslug: string }>;
};

export async function TeamLayoutContent({
  children,
  params,
}: TeamLayoutContentProps) {
  const { wslug, tslug } = await params;

  return (
    <div className="flex flex-col gap-4">
      <TeamTabs wslug={wslug} tslug={tslug} />
      <div className="flex-1">{children}</div>
    </div>
  );
}
