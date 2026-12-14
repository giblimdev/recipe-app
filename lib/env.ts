/*
path :           lib/env.ts
tag :            ["env", "config", "zod", "server-only"]
projectId:       <UltimateBaseApp>
type:            config
generic:         true

role:            Valide au démarrage les variables d'environnement critiques
                 (DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL, NODE_ENV)
                 via Zod et exporte un objet `env` typé et immuable. Lève une
                 erreur explicite AVANT qu'un service n'échoue silencieusement
                 en production. SERVER-ONLY : ne jamais importer depuis un
                 composant client (le secret Better Auth fuirait dans le bundle).

flow:            process.env → envSchema.safeParse → si success export env
                 gelé ; si échec throw Error avec la liste des variables
                 invalides (chemin + message FR).

ecosystem:       Config = [
                   "@/lib/constants.ts",
                   "@/lib/env.ts",
                 ]
relatedFiles:    ["@/lib/db.ts",
                  "@/lib/auth-server.ts"]
imports:         ["zod"]
exports:         ["env", "Env"]

userStories:     ["*en tant que développeur je veux être alerté immédiatement si une variable d'environnement est absente ou invalide"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL est requis")
    .refine(
      (value) =>
        value.startsWith("postgres://") || value.startsWith("postgresql://"),
      "DATABASE_URL doit être une URL PostgreSQL valide",
    ),

  BETTER_AUTH_SECRET: z
    .string()
    .min(32, "BETTER_AUTH_SECRET doit faire au moins 32 caractères"),

  BETTER_AUTH_URL: z
    .string()
    .url("BETTER_AUTH_URL doit être une URL valide"),

  NEXT_PUBLIC_APP_URL: z
    .string()
    .url("NEXT_PUBLIC_APP_URL doit être une URL valide")
    .optional(),
});

export type Env = z.infer<typeof envSchema>;

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".")} : ${issue.message}`)
    .join("\n");

  throw new Error(
    `Variables d'environnement invalides :\n${issues}\n\nConsultez le fichier .env.example.`,
  );
}

export const env: Readonly<Env> = Object.freeze(parsed.data);