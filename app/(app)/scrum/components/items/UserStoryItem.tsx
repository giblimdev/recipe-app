/*
path :           components/scrum/items/UserStoryItem.tsx
tag :            ["scrum", "user-story", "us", "item", "presentation", "generic"]
projectId:       <UltimateBaseApp>
type:            component
generic:         true

role:            Présentation d'une User Story (titre + asA/iWant/soThat
                 condensé + priorité + statut). Utilisé comme `renderItem`
                 de ScrumSortableView.

flow:            UserStoryItem({ userStory }) → titre + « En tant que … je
                 veux … afin de … » + priority · status.

ecosystem:       Scrum = [
                   "@/components/scrum/items/UserStoryItem.tsx",
                   "@/components/scrum/ScrumSortableView.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/us/page.tsx",
                 ]
relatedFiles:    ["@/lib/scrum/types.ts"]
imports:         ["@/lib/scrum/types"]
exports:         ["UserStoryItem", "UserStoryItemProps"]
useBy:           ["@/app/(app)/scrum/projects/[projectId]/us/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir le détail d'une US"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import type { UserStory } from "@/lib/scrum/types";

export type UserStoryItemProps = { userStory: UserStory };

export function UserStoryItem({ userStory }: UserStoryItemProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-sm font-medium">{userStory.title}</span>
      <span className="text-xs text-muted-foreground">
        En tant que {userStory.asA}, je veux {userStory.iWant}, afin de{" "}
        {userStory.soThat}.
      </span>
      <span className="text-[11px] text-muted-foreground">
        {userStory.priority} · {userStory.status}
        {userStory.storyPoints != null ? ` · ${userStory.storyPoints} pts` : ""}
      </span>
    </div>
  );
}