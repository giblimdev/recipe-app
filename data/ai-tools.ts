/*
path :           data/ai-tools.ts
tag :            ["data", "ai", "tools", "links", "reference", "client-safe"]
projectId:       <UltimateBaseApp>
type:            config
generic:         true

role:            Source de vérité pour la page /dev/ia-link. Liste les
                 principaux outils d'IA classés par catégorie : chatbots,
                 assistants de code, génération image/vidéo, audio,
                 orchestration d'agents, API d'hébergement de modèles et
                 recherche. Aucun import runtime Prisma, 100% client-safe.
                 Chaque entrée fournit name, url, description et un tag
                 court pour l'affichage. Ordre de catégories = ordre
                 d'affichage.

flow:            data/ai-tools.ts → import AI_CATEGORIES dans
                 app/(app)/dev/ia-link/page.tsx → map sur les catégories →
                 rendu par section + card par outil.

ecosystem:       DevGuide = [
                   "@/data/ai-tools.ts",
                   "@/app/(app)/dev/ia-link/page.tsx",
                 ]
relatedFiles:    ["@/app/(app)/dev/ia-link/page.tsx"]
imports:         []
exports:         ["AiTool", "AiCategory", "AI_CATEGORIES",
                  "ALL_AI_TOOLS"]
useBy:           ["@/app/(app)/dev/ia-link/page.tsx"]

userStories:     ["*en tant que développeur je veux accéder rapidement aux principaux outils IA",
                  "*en tant que développeur je veux voir les outils classés par catégorie"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

export type AiTool = {
  name: string;
  url: string;
  description: string;
  /** Tag court affiché en badge (ex: "FR", "open-source", "freemium"). */
  tag?: string;
};

export type AiCategory = {
  id: string;
  title: string;
  subtitle: string;
  /** Classe Tailwind gradient pour la pastille de catégorie. */
  gradient: string;
  tools: AiTool[];
};

export const AI_CATEGORIES: AiCategory[] = [
  {
    id: "chatbots",
    title: "Chatbots & LLM",
    subtitle: "Assistants conversationnels génériques, raisonnement, rédaction.",
    gradient: "from-blue-500 to-cyan-500",
    tools: [
      { name: "ChatGPT", url: "https://chat.openai.com", description: "Référence OpenAI, GPT-4o / GPT-5.", tag: "freemium" },
      { name: "Claude", url: "https://claude.ai", description: "Anthropic, excellent sur le code et les longs contextes.", tag: "freemium" },
      { name: "Gemini", url: "https://gemini.google.com", description: "Google, multimodal natif.", tag: "freemium" },
      { name: "Mistral Le Chat", url: "https://chat.mistral.ai", description: "Français, rapide et performant.", tag: "FR" },
      { name: "Grok", url: "https://grok.com", description: "xAI, temps réel via X.", tag: "freemium" },
      { name: "DeepSeek", url: "https://chat.deepseek.com", description: "Open-weight, très fort en code.", tag: "open" },
      { name: "Qwen", url: "https://chat.qwen.ai", description: "Alibaba, multi-langue + code.", tag: "open" },
      { name: "Llama", url: "https://llama.com", description: "Meta, open-weight de référence.", tag: "open" },
      { name: "Perplexity", url: "https://perplexity.ai", description: "Chat + recherche web sourcée.", tag: "search" },
      { name: "Microsoft Copilot", url: "https://copilot.microsoft.com", description: "Intégré Windows/Office.", tag: "freemium" },
      { name: "HuggingChat", url: "https://huggingface.co/chat", description: "Multi-modèles open-source.", tag: "open" },
      { name: "Poe", url: "https://poe.com", description: "Agrégateur multi-LLM.", tag: "freemium" },
    ],
  },
  {
    id: "coding",
    title: "Assistants de code",
    subtitle: "Autocomplete, pair-programming, agents de build, IDE augmentés.",
    gradient: "from-violet-500 to-fuchsia-500",
    tools: [
      { name: "GitHub Copilot", url: "https://github.com/features/copilot", description: "Autocomplete + chat intégré IDE.", tag: "IDE" },
      { name: "Cursor", url: "https://cursor.com", description: "Fork VS Code orienté IA.", tag: "IDE" },
      { name: "Windsurf", url: "https://windsurf.com", description: "IDE agentique (Codeium).", tag: "IDE" },
      { name: "Cline", url: "https://cline.bot", description: "Extension VS Code agentique open-source.", tag: "open" },
      { name: "Aider", url: "https://aider.chat", description: "CLI pair-programming Git-aware.", tag: "CLI" },
      { name: "Claude Code", url: "https://claude.com/product/claude-code", description: "CLI Anthropic pour dev.", tag: "CLI" },
      { name: "Continue.dev", url: "https://continue.dev", description: "Plugin IDE open-source multi-LLM.", tag: "open" },
      { name: "Codeium", url: "https://codeium.com", description: "Gratuit, alternative Copilot.", tag: "free" },
      { name: "Tabnine", url: "https://tabnine.com", description: "Autocomplete privacy-first.", tag: "IDE" },
      { name: "Amazon Q Developer", url: "https://aws.amazon.com/q/developer", description: "Ex-CodeWhisperer, AWS.", tag: "AWS" },
      { name: "Replit Agent", url: "https://replit.com", description: "IDE cloud + agent de build.", tag: "cloud" },
      { name: "Bolt.new", url: "https://bolt.new", description: "Génération full-stack depuis prompt.", tag: "cloud" },
      { name: "v0", url: "https://v0.dev", description: "Génération UI React/Tailwind.", tag: "UI" },
      { name: "Lovable", url: "https://lovable.dev", description: "App builder full-stack IA.", tag: "cloud" },
    ],
  },
  {
    id: "image-video",
    title: "Image & vidéo",
    subtitle: "Génération d'images, vidéos, assets pour maquettes et UI.",
    gradient: "from-orange-500 to-rose-500",
    tools: [
      { name: "Midjourney", url: "https://midjourney.com", description: "Référence image, qualité esthétique.", tag: "payant" },
      { name: "DALL·E 3", url: "https://openai.com/dall-e-3", description: "Intégré ChatGPT.", tag: "freemium" },
      { name: "Flux", url: "https://blackforestlabs.ai", description: "Open-weight, très bon rendu.", tag: "open" },
      { name: "Stable Diffusion", url: "https://stability.ai", description: "Open-source, local possible.", tag: "open" },
      { name: "Ideogram", url: "https://ideogram.ai", description: "Excellent sur le texte dans l'image.", tag: "freemium" },
      { name: "Leonardo", url: "https://leonardo.ai", description: "Assets de jeu, contrôle fin.", tag: "freemium" },
      { name: "Runway", url: "https://runwayml.com", description: "Vidéo IA (Gen-3).", tag: "payant" },
      { name: "Sora", url: "https://openai.com/sora", description: "Vidéo texte→vidéo d'OpenAI.", tag: "payant" },
      { name: "Pika", url: "https://pika.art", description: "Vidéo courte, créative.", tag: "freemium" },
    ],
  },
  {
    id: "audio",
    title: "Audio & voix",
    subtitle: "Synthèse vocale, transcription, génération musicale.",
    gradient: "from-emerald-500 to-teal-500",
    tools: [
      { name: "ElevenLabs", url: "https://elevenlabs.io", description: "Synthèse vocale réaliste.", tag: "freemium" },
      { name: "Whisper", url: "https://openai.com/research/whisper", description: "Transcription audio (open).", tag: "open" },
      { name: "Suno", url: "https://suno.com", description: "Génération musicale.", tag: "freemium" },
      { name: "Udio", url: "https://udio.com", description: "Alternative Suno.", tag: "freemium" },
    ],
  },
  {
    id: "agents",
    title: "Agents & orchestration",
    subtitle: "Frameworks pour agents LLM, RAG, workflows automatisés.",
    gradient: "from-zinc-700 to-zinc-900",
    tools: [
      { name: "LangChain", url: "https://langchain.com", description: "Framework agents/LLM.", tag: "open" },
      { name: "LlamaIndex", url: "https://llamaindex.ai", description: "RAG et indexation.", tag: "open" },
      { name: "CrewAI", url: "https://crewai.com", description: "Orchestration multi-agents.", tag: "open" },
      { name: "AutoGen", url: "https://microsoft.github.io/autogen", description: "Agents Microsoft.", tag: "open" },
      { name: "n8n", url: "https://n8n.io", description: "Automatisation workflow + IA.", tag: "open" },
    ],
  },
  {
    id: "apis",
    title: "API & hébergement",
    subtitle: "Passerelles, inférence, hub de modèles open-source.",
    gradient: "from-amber-500 to-orange-500",
    tools: [
      { name: "Hugging Face", url: "https://huggingface.co", description: "Hub de modèles open-source.", tag: "hub" },
      { name: "Replicate", url: "https://replicate.com", description: "API modèles à la demande.", tag: "api" },
      { name: "OpenRouter", url: "https://openrouter.ai", description: "Passerelle multi-LLM (1 clé).", tag: "api" },
      { name: "Together AI", url: "https://together.ai", description: "Inférence performante.", tag: "api" },
      { name: "Groq", url: "https://groq.com", description: "Inférence ultra-rapide (LPU).", tag: "api" },
    ],
  },
  {
    id: "search",
    title: "Recherche & docs",
    subtitle: "Moteurs de recherche augmentés par IA, recherche académique.",
    gradient: "from-sky-500 to-blue-500",
    tools: [
      { name: "Phind", url: "https://phind.com", description: "Recherche orientée dev.", tag: "search" },
      { name: "You.com", url: "https://you.com", description: "Moteur IA sourcé.", tag: "search" },
      { name: "Elicit", url: "https://elicit.com", description: "Recherche académique.", tag: "search" },
    ],
  },
];

/** Liste plate de tous les outils (utile pour la recherche globale). */
export const ALL_AI_TOOLS: AiTool[] = AI_CATEGORIES.flatMap((c) => c.tools);