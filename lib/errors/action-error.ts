/*
path :           lib/errors/action-error.ts
tag :            ["core", "errors", "server-actions", "action-result"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        true

role :           Classe ActionError typée (extends Error) avec code, message,
                 fieldErrors optionnels et factories statiques (notFound,
                 invalidData, conflict, crossWorkspace, transactionFailed,
                 importInvalid). Permet aux services métier de lever des erreurs
                 prévisibles sans dépendre de l'UI ni exposer des détails techniques.

flow :           Service métier → throw ActionError.xxx(...) → capturé par
                 toActionResult() → converti en ActionResult{success:false, error}.

ecosystem :      Socle = [
                   "@/lib/errors/action-error.ts",
                   "@/lib/errors/to-action-result.ts",
                   "@/lib/types/action-result.ts",
                   "@/lib/validations/common.ts",
                   "@/utils/slugify/index.ts",
                   "@/utils/units/index.ts",
                 ]
relatedFiles :   ["@/lib/types/action-result.ts", "@/lib/errors/to-action-result.ts"]
imports :        ["@/lib/types/action-result"]
exports :        ["ActionError"]
useBy :          ["@/lib/errors/to-action-result.ts", "@/lib/[feature]/service.ts (par feature)"]

userStories :    ["*en tant que développeur je veux lever des erreurs métier typées et prévisibles",
                  "*en tant que développeur je veux des codes d'erreur stables côté client"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { ActionErrorCode } from "@/lib/types/action-result";

export class ActionError extends Error {
  public readonly code: ActionErrorCode;
  public readonly fieldErrors?: Record<string, string[]>;

  constructor(
    code: ActionErrorCode,
    message: string,
    fieldErrors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ActionError";
    this.code = code;
    this.fieldErrors = fieldErrors;
  }

  static notFound(message = "Ressource introuvable"): ActionError {
    return new ActionError("NOT_FOUND", message);
  }

  static invalidData(
    message = "Données invalides",
    fieldErrors?: Record<string, string[]>,
  ): ActionError {
    return new ActionError("INVALID_DATA", message, fieldErrors);
  }

  static conflict(message: string): ActionError {
    return new ActionError("CONFLICT", message);
  }

  static crossWorkspace(
    message = "Ressource hors du workspace courant",
  ): ActionError {
    return new ActionError("CROSS_WORKSPACE", message);
  }

  static transactionFailed(
    message = "Échec de la transaction",
  ): ActionError {
    return new ActionError("TRANSACTION_FAILED", message);
  }

  static importInvalid(
    message: string,
    fieldErrors?: Record<string, string[]>,
  ): ActionError {
    return new ActionError("IMPORT_INVALID", message, fieldErrors);
  }

  static unauthorized(message = "Non authentifié"): ActionError {
    return new ActionError("UNAUTHORIZED", message);
  }

  static forbidden(message = "Accès refusé"): ActionError {
    return new ActionError("FORBIDDEN", message);
  }
}