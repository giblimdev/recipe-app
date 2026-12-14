/*
path :           lib/workspace/slugify.ts
tag :            ["workspace", "slug", "helper", "onboarding", "team"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Transforme un texte libre (nom de workspace, d'équipe…) en
                 slug conforme à slugRegex de lib/validations/workspace.ts :
                 minuscules, chiffres et tirets simples, sans tiret en début
                 ni en fin, 80 caractères max. Retire les accents. Ne lève
                 jamais : retourne une chaîne vide si rien d'exploitable.
flow:            slugify(input) → normalize NFD → suppression des diacritiques
                 → minuscules → caractères non alphanumériques → "-" →
                 compactage des tirets → trim des tirets → coupe à 80.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/validations/workspace.ts",
                  "@/components/workspace/WorkspaceForm.tsx",
                  "@/components/workspace/TeamForm.tsx"]
imports:         []
exports:         ["slugify", "MAX_SLUG_LENGTH"]
useBy:           ["@/components/workspace/WorkspaceForm.tsx"]

userStories:     ["*en tant que utilisateur je veux que le slug soit généré automatiquement depuis le nom"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

/** Longueur max alignée sur le schéma Zod (slug.max(80)). */
export const MAX_SLUG_LENGTH = 80;

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/g, "");
}