/*
path :           components/team/TeamGrid.tsx
tag :            ["team", "grid", "dnd", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Vue GRILLE des teams. Wrap SortableGrid.

userStories :    ["*en tant qu'utilisateur je veux réordonner mes établissements en grille"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { SortableGrid } from "@/components/dnd/SortableGrid";
import { TeamCard } from "@/components/team/TeamCard";
import type { TeamRow } from "@/lib/team/types";

export type TeamGridProps = {
  workspaceId: string;
  teams: TeamRow[];
  onReorder: (next: TeamRow[]) => void | Promise<void>;
  onEdit: (team: TeamRow) => void;
  onDelete: (team: TeamRow) => void;
};

export function TeamGrid({
  workspaceId,
  teams,
  onReorder,
  onEdit,
  onDelete,
}: TeamGridProps) {
  const handleInternalReorder = (activeId: string, overId: string) => {
    const oldIdx = teams.findIndex((c) => c.id === activeId);
    const newIdx = teams.findIndex((c) => c.id === overId);
    if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return;

    const next = [...teams];
    const [moved] = next.splice(oldIdx, 1);
    next.splice(newIdx, 0, moved);

    return onReorder(next);
  };

  return (
    <SortableGrid
      items={teams}
      onReorder={handleInternalReorder}
      renderItem={(team: TeamRow) => (
        <TeamCard
          workspaceId={workspaceId}
          team={team}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )}
    />
  );
}