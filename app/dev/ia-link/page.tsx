/*
path :           app/dev/ia-link/page.tsx
tag :            ["dev", "ia", "ai", "tools", "links", "reference", "client"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Répertoire des outils IA. Consomme data/ai-tools.ts et
                 affiche les 52 outils classés en 7 catégories (chatbots,
                 coding, image/vidéo, audio, agents, API, recherche).
                 Chaque outil est une carte cliquable qui s'ouvre dans un
                 nouvel onglet. Recherche globale accent-insensitive sur
                 name + description + tag. Page 100% client (state + motion).

flow:            DevIaPage() → AI_CATEGORIES + ALL_AI_TOOLS →
                 recherche normalisée → sections filtrées → Card par outil
                 → <a target="_blank"> → site officiel de l'outil.

ecosystem:       DevGuide = [
                   "@/app/(app)/dev/ia-link/page.tsx",
                   "@/data/ai-tools.ts",
                 ]
relatedFiles:    ["@/data/ai-tools.ts"]
imports:         ["react", "next/link", "motion/react", "lucide-react",
                  "@/components/ui/card", "@/components/ui/badge",
                  "@/components/ui/separator", "@/components/ui/input",
                  "@/components/ui/button", "@/lib/utils",
                  "@/data/ai-tools"]
exports:         ["default DevIaPage"]
useBy:           []

userStories:     ["*en tant que développeur je veux accéder rapidement aux principaux outils IA",
                  "*en tant que développeur je veux filtrer les outils par catégorie ou par recherche"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import Link from "next/link";
import { motion, MotionConfig, type Variants } from "motion/react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  ArrowUpRight,
  Bot,
  Code2,
  Compass,
  Image as ImageIcon,
  ListFilter,
  MessageSquare,
  Music,
  Network,
  Search,
  Server,
  Sparkles,
} from "lucide-react";
import {
  AI_CATEGORIES,
  ALL_AI_TOOLS,
  type AiCategory,
  type AiTool,
} from "@/data/ai-tools";

/* ─────────────────────────────────────────────
   Variants Framer Motion
   ───────────────────────────────────────────── */
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.04, delayChildren: 0.03 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
  },
};

/* ─────────────────────────────────────────────
   Icône par catégorie + tag → classes
   ───────────────────────────────────────────── */
const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  chatbots: <MessageSquare className="h-5 w-5" />,
  coding: <Code2 className="h-5 w-5" />,
  "image-video": <ImageIcon className="h-5 w-5" />,
  audio: <Music className="h-5 w-5" />,
  agents: <Network className="h-5 w-5" />,
  apis: <Server className="h-5 w-5" />,
  search: <Compass className="h-5 w-5" />,
};

const TAG_STYLES: Record<string, string> = {
  open: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  free: "border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-400",
  freemium: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  payant: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-400",
  FR: "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-400",
  IDE: "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-400",
  CLI: "border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-400",
  cloud: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400",
  api: "border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-400",
  search: "border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-400",
  hub: "border-pink-500/30 bg-pink-500/10 text-pink-700 dark:text-pink-400",
  AWS: "border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-400",
  UI: "border-purple-500/30 bg-purple-500/10 text-purple-700 dark:text-purple-400",
};

function tagClass(tag: string | undefined): string {
  if (!tag) return "border-border/70 bg-muted text-muted-foreground";
  return TAG_STYLES[tag] ?? "border-border/70 bg-muted text-muted-foreground";
}

/* ─────────────────────────────────────────────
   Utilitaires de recherche
   ───────────────────────────────────────────── */
function normalizeSearch(value: string): string {
  return value
    .toLocaleLowerCase("fr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function matchTool(tool: AiTool, query: string): boolean {
  if (!query) return true;
  return normalizeSearch(`${tool.name} ${tool.description} ${tool.tag ?? ""}`).includes(
    query,
  );
}

/* ─────────────────────────────────────────────
   Card d'un outil (lien externe)
   ───────────────────────────────────────────── */
function ToolCard({ tool }: { tool: AiTool }) {
  return (
    <a
      href={tool.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group flex min-w-0 flex-col gap-3 rounded-xl border border-border/70 bg-card p-4 transition-all duration-200",
        "hover:-translate-y-0.5 hover:border-primary/30 hover:bg-muted/20 hover:shadow-md",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
      )}
      aria-label={`Ouvrir ${tool.name} dans un nouvel onglet`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="truncate text-sm font-semibold text-foreground group-hover:text-primary">
            {tool.name}
          </span>
          {tool.tag && (
            <Badge
              variant="outline"
              className={cn("h-5 shrink-0 px-1.5 text-[10px] font-medium", tagClass(tool.tag))}
            >
              {tool.tag}
            </Badge>
          )}
        </div>
        <ArrowUpRight
          className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
          aria-hidden="true"
        />
      </div>
      <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
        {tool.description}
      </p>
    </a>
  );
}

/* ─────────────────────────────────────────────
   Section : catégorie
   ───────────────────────────────────────────── */
function CategorySection({
  category,
  query,
}: {
  category: AiCategory;
  query: string;
}) {
  const normalized = normalizeSearch(query);
  const filtered = React.useMemo(
    () => category.tools.filter((tool) => matchTool(tool, normalized)),
    [category.tools, normalized],
  );

  if (filtered.length === 0) return null;

  const Icon = CATEGORY_ICONS[category.id] ?? <Sparkles className="h-5 w-5" />;

  return (
    <motion.section
      id={category.id}
      variants={itemVariants}
      className="scroll-mt-24 flex flex-col gap-4"
      aria-labelledby={`${category.id}-heading`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-sm",
              category.gradient,
            )}
          >
            {Icon}
          </span>
          <div className="min-w-0">
            <h2
              id={`${category.id}-heading`}
              className="text-lg font-bold tracking-tight text-foreground sm:text-xl"
            >
              {category.title}
            </h2>
            <p className="mt-0.5 text-xs leading-5 text-muted-foreground sm:text-sm">
              {category.subtitle}
            </p>
          </div>
        </div>
        <Badge variant="secondary" className="shrink-0 tabular-nums">
          {filtered.length} / {category.tools.length}
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((tool) => (
          <ToolCard key={`${category.id}-${tool.name}`} tool={tool} />
        ))}
      </div>
    </motion.section>
  );
}

/* ─────────────────────────────────────────────
   Page
   ───────────────────────────────────────────── */
export default function DevIaPage() {
  const [query, setQuery] = React.useState("");

  const totalTools = ALL_AI_TOOLS.length;
  const openSourceCount = React.useMemo(
    () => ALL_AI_TOOLS.filter((t) => t.tag === "open").length,
    [],
  );
  const freemiumCount = React.useMemo(
    () =>
      ALL_AI_TOOLS.filter((t) => t.tag === "freemium" || t.tag === "free")
        .length,
    [],
  );

  const filteredTotal = React.useMemo(() => {
    const normalized = normalizeSearch(query);
    if (!normalized) return totalTools;
    return ALL_AI_TOOLS.filter((t) => matchTool(t, normalized)).length;
  }, [query, totalTools]);

  const hasResults = filteredTotal > 0;

  const navigationItems = AI_CATEGORIES.map((c) => ({
    id: c.id,
    label: c.title,
    count: c.tools.length,
  }));

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-full flex-1 flex-col overflow-hidden bg-background">
        {/* Décor d'arrière-plan */}
        <div
          className="pointer-events-none absolute inset-0 -z-0 overflow-hidden"
          aria-hidden="true"
        >
          <div className="absolute -top-40 left-[-8rem] h-[28rem] w-[28rem] rounded-full bg-violet-400/[0.09] blur-3xl dark:bg-violet-500/[0.07]" />
          <div className="absolute right-[-10rem] top-[28rem] h-[30rem] w-[30rem] rounded-full bg-blue-400/[0.08] blur-3xl dark:bg-blue-500/[0.06]" />
          <div className="absolute bottom-20 left-1/3 h-[24rem] w-[24rem] rounded-full bg-emerald-400/[0.07] blur-3xl dark:bg-emerald-500/[0.05]" />
        </div>

        <main className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
          {/* En-tête */}
          <motion.header
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="flex flex-col gap-6"
          >
            <motion.div
              variants={itemVariants}
              className="flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="font-medium">Ultimate Base App</span>
                <span aria-hidden="true">/</span>
                <span>Developer Toolkit</span>
                <span aria-hidden="true">/</span>
                <span>IA Links</span>
              </div>
              <Badge
                variant="outline"
                className="gap-1.5 border-violet-500/25 bg-violet-500/[0.06] px-2.5 py-1 text-violet-700 dark:text-violet-400"
              >
                <Bot className="h-3.5 w-3.5" />
                Répertoire IA
              </Badge>
            </motion.div>

            <motion.div variants={itemVariants} className="max-w-3xl space-y-3">
              <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                Outils{" "}
                <span className="bg-gradient-to-r from-violet-600 via-blue-600 to-emerald-600 bg-clip-text text-transparent">
                  d&apos;IA
                </span>
              </h1>
              <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
                Les {totalTools} principaux outils d&apos;IA utilisés en
                développement : chatbots, assistants de code, génération
                d&apos;images et vidéos, audio, frameworks d&apos;agents, API
                et recherche. Cliquez sur une carte pour ouvrir le site
                officiel dans un nouvel onglet.
              </p>
            </motion.div>

            {/* Stats */}
            <motion.div
              variants={itemVariants}
              className="grid grid-cols-1 gap-3 sm:grid-cols-3"
            >
              <Card className="border-border/70 bg-card/80 shadow-none">
                <CardContent className="flex items-center gap-3 p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400">
                    <Bot className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-2xl font-bold tabular-nums">{totalTools}</p>
                    <p className="text-xs text-muted-foreground">
                      Outils au total
                    </p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-border/70 bg-card/80 shadow-none">
                <CardContent className="flex items-center gap-3 p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <Code2 className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-2xl font-bold tabular-nums">
                      {openSourceCount}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Open-source
                    </p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-border/70 bg-card/80 shadow-none">
                <CardContent className="flex items-center gap-3 p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-2xl font-bold tabular-nums">
                      {freemiumCount}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Gratuit / freemium
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Recherche + navigation */}
            <motion.div
              variants={itemVariants}
              className="sticky top-3 z-20 flex flex-col gap-3 rounded-2xl border border-border/70 bg-background/90 p-3 shadow-lg shadow-black/[0.03] backdrop-blur-xl sm:p-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Rechercher un outil, une description, un tag…"
                    className="h-11 border-border/70 bg-card pl-9 pr-10 text-sm shadow-none focus-visible:ring-2"
                    aria-label="Rechercher dans les outils IA"
                    autoComplete="off"
                  />
                  {query.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Effacer la recherche"
                      title="Effacer la recherche"
                      className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="sr-only">Effacer</span>
                      <span aria-hidden="true">×</span>
                    </button>
                  )}
                </div>

                <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <ListFilter className="h-4 w-4" />
                    <span className="tabular-nums">
                      {filteredTotal} résultat{filteredTotal > 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href="/dev"
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "h-9 gap-1.5",
                      )}
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span className="hidden sm:inline">Référence dev</span>
                      <span className="sm:hidden">Retour</span>
                    </Link>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
                <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Catégories
                </span>
                {navigationItems.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="inline-flex h-7 items-center gap-1.5 rounded-full border border-border/70 bg-card px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {item.label}
                    <span className="text-[10px] tabular-nums text-muted-foreground/70">
                      {item.count}
                    </span>
                  </a>
                ))}
              </div>
            </motion.div>
          </motion.header>

          {/* Sections */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="flex flex-col gap-9"
          >
            {AI_CATEGORIES.map((category) => (
              <React.Fragment key={category.id}>
                <CategorySection category={category} query={query} />
                <Separator />
              </React.Fragment>
            ))}

            {!hasResults && (
              <motion.div
                variants={itemVariants}
                className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 px-5 py-16 text-center"
              >
                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                  <Search className="h-5 w-5" />
                </span>
                <h2 className="text-base font-semibold">Aucun résultat trouvé</h2>
                <p className="mt-1 max-w-md text-sm leading-6 text-muted-foreground">
                  Aucun outil ne correspond à « {query} ». Essayez un autre
                  terme ou effacez votre recherche.
                </p>
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "mt-4",
                  )}
                >
                  Effacer la recherche
                </button>
              </motion.div>
            )}
          </motion.div>

          {/* Footer */}
          <footer className="flex flex-col gap-2 border-t border-border/60 pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>Ultimate Base App · Répertoire des outils IA</p>
            <p className="tabular-nums">
              {AI_CATEGORIES.length} catégories · {totalTools} outils
            </p>
          </footer>
        </main>
      </div>
    </MotionConfig>
  );
}