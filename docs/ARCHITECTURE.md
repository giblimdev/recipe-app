## 7️⃣ `docs/ARCHITECTURE.md`

```md
# Architecture — UltimateBaseApp / recipe-app-v0

## Vue d'ensemble

Next.js 16 (App Router) + Prisma 7 + Better Auth + shadcn/ui.
Multi-tenant strict : chaque entité métier est scopée par `workspaceId`,
chaque sous-entité par `teamId` (quand applicable).

## Couches
┌──────────────────────────────────────────────────────────┐
│ app/ Pages serveur (Server Components) │
│ ──── │
│ Chargent la session (getSession) → workspace scopé │
│ → appellent queries.ts → passent aux composants client │
└──────────────────────────────────────────────────────────┘
↓ props
┌──────────────────────────────────────────────────────────┐
│ components/ UI Client (RHF, Dialog, DnD, etc.) │
│ ───────── │
│ Formulaires (zodResolver) → appellent Action │
└──────────────────────────────────────────────────────────┘
↓ fetch RSC
┌──────────────────────────────────────────────────────────┐
│ actions//actions.ts Server Actions ("use server") │
│ ───────────────── │
│ 1. getSession() │
│ 2. SafeParse Zod │
│ 3. appellent service.ts │
│ 4. revalidatePath │
│ 5. wrap toActionResult → ActionResult<T> │
└──────────────────────────────────────────────────────────┘
↓
┌──────────────────────────────────────────────────────────┐
│ lib//service.ts Logique métier + transactions │
│ ───────── │
│ - vérifie workspaceId │
│ - catch P2002/P2025 → ActionError │
│ - $transaction si multi-écritures │
└──────────────────────────────────────────────────────────┘
↓
┌──────────────────────────────────────────────────────────┐
│ lib/*/queries.ts Lectures Prisma isolées │
│ ───────── │
│ ⚠️ Import dynamique de @/lib/db dans CHAQUE fonction │
│ (fix randomBytes de PrismaNeon au module load) │
└──────────────────────────────────────────────────────────┘
↓
┌──────────────────────────────────────────────────────────┐
│ lib/db.ts Singleton PrismaClient + Neon │
└──────────────────────────────────────────────────────────┘

text

## Conventions par module

Chaque feature (workspace, allergen, ingredient, recipe, team, menu, etc.) :
lib/<feature>/
types.ts Types TS purs (Row, Input, Ref) — zéro dépendance Prisma
schemas.ts Schémas Zod (form + actions). ⚠️ Règle Zod v4 :
pas de .default()/.coerce()/.transform() si utilisé avec
zodResolver + useForm<z.infer<>> (input ≠ output)
queries.ts Lectures Prisma (avec import dynamique de lib/db)
service.ts Écritures Prisma + transactions + ActionError
actions/<feature>/
actions.ts 4-6 Server Actions (create/update/delete/reorder…)
⚠️ "use server" → chaque export DOIT être une fonction
async DÉCLARÉE dans le fichier (pas de export { X } from)
components/<feature>/
XxxList.tsx (optionnel) Vue liste avec DnD (SortableList)
XxxGrid.tsx (optionnel) Vue grille avec DnD (SortableGrid)
XxxCard.tsx (optionnel) Carte unitaire
XxxForm.tsx Modale create/edit — 1 resolver Zod unique,
contenu dans XxxFormInner (DANS DialogContent) pour
reset naturel sans useEffect
XxxDetails.tsx Vue lecture seule + édition inline (Workspace, Team)
XxxActions.tsx Barre d'actions (statut toggle, delete, etc.)
XxxView.tsx Wrapper client (toggle liste/grille, recherche, filtres)
app/business/workspaces/[workspaceId]/<feature>/
page.tsx Liste (Server Component)
[id]/page.tsx Détail (Server Component)

text

## Règles invariantes

| Règle | Raison |
|---|---|
| `export const instant = false;` + `await connection();` sur toute page serveur qui lit DB/session | Next 16 Cache Components refuse le prerender sinon |
| Import dynamique `await import("@/lib/db")` dans chaque fonction de `queries.ts` **et** `service.ts` | Le `new PrismaNeon()` appelle `crypto.randomBytes` au module load → erreur prerender si load statique |
| Un **seul resolver Zod** par formulaire (`createXxxSchema`) utilisé en create ET edit | Évite l'union TS `Resolver<A \| B>` incompatible avec `useForm<A>` |
| **Pas de `.default()`** dans les schemas utilisés par `zodResolver` | Zod v4 : input ≠ output quand default est présent |
| State du formulaire dans un sous-composant `*FormInner` rendu DANS `DialogContent` | Radix démonte `DialogContent` à la fermeture → reset naturel, zéro `useEffect` |
| `key={entity?.id ?? "new"}` sur `*FormInner` | Force un remount si le parent change l'entité sans fermer |
| `<Link className="ghost-icon ...">` au lieu de `<Button asChild><Link>` | Pas de `@radix-ui/react-slot` dans package.json → `asChild` inexistant |
| Toute opération service vérifie `workspaceId` (et `teamId` si applicable) → `ActionError.crossWorkspace()` | Isolation multi-tenant |
| `revalidatePath` après chaque mutation | Cache invalidé pour les Server Components parents |

## Sécurité — isolation workspace

- **Filtre primaire** : `where: { workspaceId }` dans chaque query et service.
- **Vérification secondaire** : `existing.workspaceId === workspaceId` avant update/delete, sinon `ActionError.crossWorkspace("...")`.
- **Jamais** de `findUnique({ where: { id } })` sans vérifier le workspace après — sauf si le schema a une contrainte `@@unique([workspaceId, slug])` qui garantit le scoping.

## V1 → V2 (roadmap)

| Feature | V1 | V2 |
|---|---|---|
| Rôle guard | Aucun (commentaire `// V2: add role guard here`) | `platformRole === "SUPER_ADMIN"` en tête de page |
| Recettes intermédiaires | ❌ Skipped — "une sous-recette = ingrédient" | Ajout modèle `RecipeComponent` si besoin |
| Prix article (MenuItem) | ❌ Absent du schema | Ajouter `MenuItem.price Decimal?` |
| Fournisseur ingrédient | ❌ Absent | Ajouter `Ingredient.supplier String?` |
| Statut ingrédient | ❌ Absent | Ajouter `Ingredient.status VarChar(32)` |
| Adresse/téléphone Team | ❌ Absents | Ajouter champs structurés |
| Tests | ❌ Skipped V1 | Vitest + Playwright |
| Import JSON recettes | ✅ En place (Phase 6) | Versioning explicite (`version: 1`) |

## Dépendances notables

| Package | Usage |
|---|---|
| `next` 16.4.5 | App Router, Cache Components |
| `prisma` + `@prisma/adapter-neon` | ORM + Neon serverless |
| `better-auth` | Auth email/mot de passe |
| `react-hook-form` + `@hookform/resolvers/zod` | Formulaires |
| `zod` v4 | Validation (⚠️ voir règle input/output) |
| `@dnd-kit/core` + `sortable` | DnD (`SortableList`, `SortableGrid`) |
| `sonner` | Toasts |
| `shadcn` + `@base-ui/react` | UI primitives |
| `lucide-react` | Icônes |
