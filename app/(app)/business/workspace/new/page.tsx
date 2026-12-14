/*
 path :           app/(app)/business/workspace/new/page.tsx
 tag :            ["workspace", "onboarding", "tenant", "page", "create", "suspense"]
 projectId:       <UltimateBaseApp>
 type:            page d'entrée
 generic:         false
 
 role:            Page d'entrée d'onboarding : permet à un utilisateur connecté
                  de créer son premier Workspace (tenant). Coquille statique
                  pré-rendue ; les parties dépendant de la session sont
                  isolées dans des composants asynchrones sous <Suspense>, et
                  la lecture de session est rendue explicitement dynamique via
                  connection() (Better Auth utilise new Date() et la
                  vérification de cookie signé, interdits au prerendering
                  Next.js 16). Aucune logique métier : la saisie et la
                  mutation sont déléguées à WorkspaceForm et à la Server
                  Action createWorkspace.
 flow:            GET → coquille statique (titre, points clés) → Suspense →
                  getSessionOrRedirect (cache React) → connection() →
                  auth.api.getSession → si absente : redirect login → rendu du
                  prénom et de WorkspaceForm({ mode: "create", redirectTo,
                  cancelHref }) → createWorkspace → redirect vers le module
                  Workspace.
 ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
 relatedFiles:    ["@/components/workspace/WorkspaceForm.tsx",
                   "@/app/actions/workspace/createWorkspace.ts",
                   "@/lib/validations/workspace.ts",
                   "@/app/(app)/business/workspace/new/page.tsx"]
 imports:         ["react", "next", "next/headers", "next/navigation",
                   "next/server", "@/components/ui/card",
                   "@/components/workspace/WorkspaceForm",
                   "@/lib/auth/auth"]
 exports:         ["default (OnboardingWorkspacePage)", "metadata"]
 useBy:           []
 
 userStories:     ["*en tant que nouvel utilisateur je veux créer mon espace de travail pour commencer à utiliser la plateforme"]
 status:          wip
 pathChecked:     ✘false
 metaDataChecked: ✘false
 scriptChecked:   ✘false
 */
import * as React from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WorkspaceForm } from "@/components/workspace/WorkspaceForm";
import { auth } from "@/lib/auth/auth";

export const metadata: Metadata = {
  title: "Créer mon espace de travail",
  description:
    "Première étape : créez votre espace de travail pour inviter votre équipe et organiser vos projets.",
};

const LOGIN_PATH = "/auth/login";
const AFTER_CREATE_PATH = "/business/workspace";
const CANCEL_PATH = "/";

const ONBOARDING_POINTS: ReadonlyArray<{ title: string; text: string }> = [
  {
    title: "Un espace à vous",
    text: "Entreprise, franchise, indépendant ou espace personnel : vos données restent isolées des autres espaces.",
  },
  {
    title: "Votre équipe",
    text: "Invitez des membres et attribuez-leur un rôle (administrateur, membre, invité).",
  },
  {
    title: "Modifiable à tout moment",
    text: "Le nom, la description et le statut pourront être changés ensuite.",
  },
];

/* ─────────────────────────────────────────────
    Session (dynamique) — mutualisée par requête
    ───────────────────────────────────────────── */

// connection() : force l'exécution à la requête (jamais au prerendering),
// avant tout accès à Better Auth (new Date(), cookie signé).
// cache() : évite un double appel à getSession quand plusieurs composants
// de la même requête ont besoin de la session.
const getSessionOrRedirect = React.cache(async () => {
  await connection();
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect(LOGIN_PATH);
  }
  return session;
});

/* ─────────────────────────────────────────────
    Parties dynamiques (sous Suspense)
    ───────────────────────────────────────────── */

async function WelcomeName() {
  const session = await getSessionOrRedirect();
  return <>Bienvenue, {session.user.name}</>;
}

async function WorkspaceFormSection() {
  await getSessionOrRedirect();

  return (
    <Card className="border-border/60">
      <CardHeader>
        <CardTitle className="text-base">Nouvel espace de travail</CardTitle>
      </CardHeader>
      <CardContent>
        <WorkspaceForm
          mode="create"
          redirectTo={AFTER_CREATE_PATH}
          cancelHref={CANCEL_PATH}
        />
      </CardContent>
    </Card>
  );
}

/* ─────────────────────────────────────────────
    Fallbacks (état de chargement)
    ───────────────────────────────────────────── */

function WelcomeNameFallback() {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-3 w-32 animate-pulse rounded bg-muted align-middle"
    />
  );
}

function WorkspaceFormFallback() {
  return (
    <Card className="border-border/60" aria-busy="true">
      <CardHeader>
        <CardTitle className="text-base">Nouvel espace de travail</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4" aria-hidden="true">
        <div className="h-9 w-full animate-pulse rounded-md bg-muted" />
        <div className="h-9 w-full animate-pulse rounded-md bg-muted" />
        <div className="h-20 w-full animate-pulse rounded-md bg-muted" />
        <div className="h-9 w-full animate-pulse rounded-md bg-muted" />
      </CardContent>
    </Card>
  );
}

/* ─────────────────────────────────────────────
    Page (coquille statique)
    ───────────────────────────────────────────── */

export default function OnboardingWorkspacePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 md:py-12 lg:flex-row lg:gap-10 lg:px-8">
      <section
        aria-labelledby="onboarding-title"
        className="flex flex-col gap-4 lg:w-5/12 lg:pt-4"
      >
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          <React.Suspense fallback={<WelcomeNameFallback />}>
            <WelcomeName />
          </React.Suspense>
        </p>
        <h1
          id="onboarding-title"
          className="text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Créez votre espace de travail
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          C&apos;est la dernière étape avant de commencer. Choisissez un nom et
          un identifiant : vous pourrez ensuite inviter votre équipe.
        </p>

        <ul className="mt-2 flex flex-col gap-3">
          {ONBOARDING_POINTS.map((point) => (
            <li
              key={point.title}
              className="rounded-lg border border-border/60 bg-muted/40 p-3"
            >
              <p className="text-sm font-medium">{point.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">{point.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Formulaire de création" className="lg:w-7/12">
        <React.Suspense fallback={<WorkspaceFormFallback />}>
          <WorkspaceFormSection />
        </React.Suspense>
      </section>
    </main>
  );
}
