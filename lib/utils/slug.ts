/*
path :           lib/utils/slug.ts
tag :            ["helper", "slug", "string", "server"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         false

role:            Génération de slug URL-safe à partir d'une chaîne libre.
                 - slugify : normalise (NFD), retire les diacritiques, remplace
                   tout caractère non [a-z0-9] par "-", collapse les tirets,
                   trim les tirets en bord.
                 - ensureUniqueSlug : prend un slug de base et une fonction
                   d'existence, ajoute -2, -3… jusqu'à trouver un slug libre.
flow:            slugify("Marketing Digital") → "marketing-digital"
                 ensureUniqueSlug("marketing", exists) → "marketing" |
                 "marketing-2" | "marketing-3"…
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    []
imports:         []
exports:         ["slugify", "ensureUniqueSlug"]
useBy:           ["@/app/actions/team/createTeam.ts",
                  "@/app/actions/team/updateTeam.ts"]

userStories:     ["*en tant que je veux que le slug soit généré automatiquement"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/

/**
 * Transforme une chaîne libre en slug URL-safe.
 * "Marketing Digital" → "marketing-digital"
 * "Café & Co." → "cafe-co"
 */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // retire les diacritiques (é → e)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-") // tout ce qui n'est pas alphanumérique → "-"
    .replace(/^-+|-+$/g, "") // trim les tirets en bord
    .replace(/-{2,}/g, "-"); // collapse les tirets multiples
}

/**
 * Retourne un slug unique en ajoutant un suffixe numérique si nécessaire.
 * `exists` doit répondre vrai si le slug est déjà pris dans le périmètre
 * (ex. workspaceId + slug).
 */
export async function ensureUniqueSlug(
  base: string,
  exists: (candidate: string) => Promise<boolean>,
): Promise<string> {
  const safeBase = slugify(base) || "equipe";
  if (!(await exists(safeBase))) return safeBase;

  let i = 2;
  // Garde-fou : 1000 tentatives max, largement suffisant en pratique.
  while (i < 1000) {
    const candidate = `${safeBase}-${i}`;
    if (!(await exists(candidate))) return candidate;
    i += 1;
  }
  // Fallback improbable : suffixe court aléatoire.
  return `${safeBase}-${Date.now().toString(36)}`;
}