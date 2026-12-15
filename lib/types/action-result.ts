/*
path :           lib/types/action-result.ts
tag :            ["core", "types", "action-result", "server-actions"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        true

role :           Type ActionResult<T> uniforme pour TOUTES les Server Actions.
                 Expose le type d'erreur ActionErrorCode (aligné sur lib/errors/action-error.ts)
                 et la forme discriminée succès/erreur. Aucun "any".

flow :           importé par lib/errors/to-action-result.ts et par toutes les Server Actions
                 et composants clients qui consomment un ActionResult.

ecosystem :      Socle = [
                   "@/lib/errors/action-error.ts",
                   "@/lib/errors/to-action-result.ts",
                   "@/lib/types/action-result.ts",
                   "@/lib/validations/common.ts",
                   "@/utils/slugify/index.ts",
                   "@/utils/units/index.ts",
                 ]
relatedFiles :   ["@/lib/errors/action-error.ts", "@/lib/errors/to-action-result.ts"]
imports :        []
exports :        ["ActionErrorCode", "ActionErrorShape", "ActionResult"]
useBy :          ["@/lib/errors/action-error.ts", "@/lib/errors/to-action-result.ts"]

userStories :    ["*en tant que développeur je veux un format uniforme de retour pour toutes les Server Actions"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export type ActionErrorCode =
  | "NOT_FOUND"
  | "INVALID_DATA"
  | "CONFLICT"
  | "CROSS_WORKSPACE"
  | "TRANSACTION_FAILED"
  | "IMPORT_INVALID"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "UNKNOWN";

export type ActionErrorShape = {
  code: ActionErrorCode;
  message: string;
  fieldErrors?: Record<string, string[]>;
};

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: ActionErrorShape };