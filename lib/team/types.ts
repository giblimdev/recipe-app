/*
path :           lib/team/types.ts
tag :            ["team", "types", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Types Team (par workspace).
                 - TeamRow : ligne DB enrichie (count menus inclus).
                 - TeamRef : paire { id, name } pour les selects.
                 - TeamMenuRef : menu rattaché (liste sur la fiche).
                 - CreateTeamInput / UpdateTeamInput.

flow :           utilisé par schemas / queries / service / actions / components.

userStories :    ["*en tant qu'utilisateur je veux manipuler des teams typées"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export type TeamStatus = "ACTIVE" | "ARCHIVED";

export type TeamRow = {
  id: string;
  workspaceId: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  status: string;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
  menuCount: number;
};

export type TeamMenuRef = {
  id: string;
  name: string;
  status: string;
};

export type CreateTeamInput = {
  name: string;
  slug: string;
  description?: string;
  status: TeamStatus;
};

export type UpdateTeamInput = {
  name: string;
  description?: string;
  status: TeamStatus;
};