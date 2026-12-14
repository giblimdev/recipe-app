/*
path :           lib/workspace/serialize-workspaces.ts
tag :            ["workspace", "serialize", "json", "export"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Sérialise une liste de Workspace en JSON compatible avec
                 bulkImportWorkspacesSchema. Ne lève jamais.
flow:            serializeWorkspacesToImportJson(workspaces) → map →
                 JSON.stringify.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/validations/workspace.ts"]
imports:         ["@/lib/validations/workspace"]
exports:         ["serializeWorkspacesToImportJson", "SerializableWorkspace"]
useBy:           ["@/app/(app)/business/workspace/page.tsx"]

userStories:     ["*en tant que développeur je veux copier le JSON des workspaces"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import type {
  CreateWorkspaceInput,
  BulkImportWorkspacesInput,
} from "@/lib/validations/workspace";

export type SerializableWorkspace = CreateWorkspaceInput;

type PrismaWorkspaceLike = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: string;
};

export function serializeWorkspacesToImportJson(
  workspaces: PrismaWorkspaceLike[],
): string {
  const items: CreateWorkspaceInput[] = workspaces.map((w) => ({
    name: w.name,
    slug: w.slug,
    description: w.description,
    status: (w.status as CreateWorkspaceInput["status"]) ?? "ACTIVE",
  }));

  const payload: BulkImportWorkspacesInput = { items };
  return JSON.stringify(payload, null, 2);
}