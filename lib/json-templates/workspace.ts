/*
path :           lib/json-templates/workspace.ts
tag :            ["workspace", "json", "template", "import"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Modèle JSON d'import pour les Workspaces.
flow:            Constante WORKSPACE_IMPORT_TEMPLATE.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/validations/workspace.ts"]
imports:         ["@/lib/validations/workspace"]
exports:         ["WORKSPACE_IMPORT_TEMPLATE"]
useBy:           ["@/app/(app)/business/workspace/page.tsx"]

userStories:     ["*en tant que je veux un modèle JSON d'import de workspaces"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import type { BulkImportWorkspacesInput } from "@/lib/validations/workspace";

export const WORKSPACE_IMPORT_TEMPLATE: BulkImportWorkspacesInput = {
  items: [
    {
      name: "Mon entreprise",
      slug: "mon-entreprise",
      description: "Espace de travail principal",
      status: "ACTIVE",
    },
  ],
};