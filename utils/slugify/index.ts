/*
path :           utils/slugify/index.ts
tag :            ["core", "utils", "slugify", "slug"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        true

role :           Génération de slugs à partir d'une chaîne (accents retirés,
                 normalisation NFD, lowercase, tirets). Expose slugify() et
                 ensureUniqueSlug() (boucle d'unicité avec suffixe -2, -3…).
                 Utilisé par tous les modules possédant un champ slug
                 (allergen, ingredient-category, recipe, menu, menu-item).

flow :           slugify("Patacón Carne") → "patacon-carne".
                 ensureUniqueSlug(base, isTaken) → "patacon-carne-2" si occupé.

ecosystem :      Socle = [
                   "@/lib/errors/action-error.ts",
                   "@/lib/errors/to-action-result.ts",
                   "@/lib/types/action-result.ts",
                   "@/lib/validations/common.ts",
                   "@/utils/slugify/index.ts",
                   "@/utils/units/index.ts",
                 ]
relatedFiles :   ["@/lib/validations/common.ts"]
imports :        []
exports :        ["slugify", "ensureUniqueSlug"]
useBy :          ["@/lib/[feature]/service.ts (par feature)"]

userStories :    ["*en tant que développeur je veux générer automatiquement des slugs propres et uniques"]
status :         wip
pathChecked :    ✔true 
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 80);
}

export async function ensureUniqueSlug(
  base: string,
  isTaken: (slug: string) => Promise<boolean> | boolean,
): Promise<string> {
  const root = slugify(base) || "item";
  let candidate = root;
  let suffix = 2;

  // eslint-disable-next-line no-await-in-loop
  while (await isTaken(candidate)) {
    candidate = `${root}-${suffix++}`;
  }

  return candidate;
}