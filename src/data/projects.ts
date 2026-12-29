/**
 * Projects shown on the home page. The detail dialog renders `content` as markdown.
 * Featured projects are listed first, then the rest in array order.
 */
export const projectCategories = ["Products", "Dev tools", "AI & research"] as const
export type ProjectCategory = typeof projectCategories[number]

export type Project = {
  category: ProjectCategory
  slug: string
  title: string
  description: string
  tags: string[]
  image: string
  /** Looping scroll-through clip of the live site, shown on card hover in place of the static image. */
  video?: string
  liveUrl?: string
  githubUrl?: string
  /** npm (or other registry) page for packages/CLIs. */
  packageUrl?: string
  caseStudyUrl?: string
  npmName?: string
  featured?: boolean
  /** The current flagship project — sorted first and visually highlighted everywhere. At most one at a time. */
  pinned?: boolean
  status?: string
  content?: string
}

export const PROJECTS: Project[] = [
  // ── On the resume ──────────────────────────────────────────────
  {
    slug: "savedly",
    category: "Products",
    title: "Savedly",
    description:
      "Open-source second brain — save links, notes, videos, screenshots and PDFs, then find them by describing what you remember and ask questions with citations. Self-hostable.",
    tags: ["Next.js", "TypeScript", "Express.js", "PostgreSQL", "pgvector", "Redis", "Drizzle", "BullMQ", "LangGraph"],
    image: "/projects/savedly.png",
    video: "/projects/savedly.mp4",
    liveUrl: "https://savedly.app",
    caseStudyUrl: "https://p99engineering.com/work/savedly",
    githubUrl: "https://github.com/jyotishankar04/savedly",
    featured: true,
    pinned: true,
    status: "Launching soon",
    content: `## Overview

Savedly is an open-source (AGPL v3) "second brain" — send it a link, note, video, image, or document and it's read, summarized, tagged, embedded, and made searchable automatically through a **Redis** and **BullMQ** pipeline. Ask it a question in plain English and it answers from what you've actually saved, citing the exact memory it came from.

Self-host it for free with one Docker command and your own AI key (OpenAI, Anthropic, Groq, Google, or any OpenAI-compatible endpoint).

## Highlights

- **Automatic enrichment** — captures are read, summarized, tagged, and embedded on ingestion with no manual tagging required.
- **Hybrid search** — keyword and **pgvector** semantic search merged into a single ranked list.
- **Ask Savedly** — a **LangGraph** conversational agent over your saved content that cites sources and can create, edit, organize, and delete memories directly.
- **Collections, sharing & Vault** — public, password-protected, or invite-only sharing, a PIN-gated private vault, plus Google Calendar / Outlook sync for AI-detected events.

## Tech Stack

- **Server:** Express, TypeScript, Drizzle ORM, PostgreSQL with pgvector, Redis, BullMQ, LangGraph
- **Client:** Next.js 16 (App Router), React, Tailwind CSS
- **Extension:** Vite, React, Chrome Manifest V3`,
  },
  {
    slug: "bringbucket",
    category: "Products",
    title: "BYOC / BringBucket",
    description:
      "Bring-your-own-cloud storage SaaS — connect your own AWS S3 or Cloudflare R2 buckets and manage files from one place with zero vendor lock-in and no file data on our servers.",
    tags: ["Next.js", "TypeScript", "Express.js", "PostgreSQL", "Prisma", "AWS S3", "Cloudflare R2"],
    image: "/projects/bringbucket.png",
    video: "/projects/bringbucket.mp4",
    githubUrl: "https://github.com/jyotishankar04/BYOC",
    liveUrl: "https://bringbucket.vercel.app",
    featured: true,
    content: `## Overview

BringBucket is a BYOC ("bring your own cloud") storage SaaS platform. Users connect their own AWS S3 or Cloudflare R2 buckets and manage files through a unified workspace dashboard.

## Highlights

- **Direct-to-cloud uploads** — multipart uploads using presigned URLs, so large files go straight from the client to the bucket without routing file data through the backend server.
- **Workspace access control** — Owner, Admin, Member and Viewer roles.
- **Security** — encrypted cloud provider credentials, plus secure file sharing with expiry and password protection.

## Tech Stack

- **Frontend:** Next.js, TypeScript
- **Backend:** Express.js, PostgreSQL, Prisma
- **Storage:** AWS S3, Cloudflare R2`,
  },
  {
    slug: "startxkit",
    category: "Dev tools",
    title: "StartXKit",
    description:
      "Create scalable TypeScript backend boilerplates for Express, Fastify and Hono with a single CLI command.",
    tags: ["TypeScript", "CLI", "Express", "Fastify", "Hono", "Open Source"],
    image: "/projects/startxkit.png",
    video: "/projects/startxkit.mp4",
    githubUrl: "https://github.com/jyotishankar04/startxkit",
    liveUrl: "https://startxkit.js.org",
    packageUrl: "https://npmx.dev/package/startxkit",
    npmName: "startxkit",
    content: `## Overview

StartXKit is an open-source CLI toolkit for scaffolding runnable **TypeScript** and **JavaScript** backend projects for **Express**, **Fastify**, and **Hono**.

## Highlights

- **Architecture presets** — choose between Minimal, Modular, and Layered project structures with routes, controllers, services, and repositories.
- **CLI workflow** — scaffold apps (\`npm create @startxkit@latest\`), add feature modules (\`npx @startxkit/cli add module users\`), and inspect project health with \`doctor\` and \`info\`.
- **Configurable tooling** — optional Zod validation, Pino or console logging, CORS, error handling, dependency injection, and Dockerfiles.

## Tech Stack

- **Languages:** TypeScript, JavaScript
- **Frameworks:** Express, Fastify, Hono`,
  },
  {
    slug: "odialang",
    category: "Dev tools",
    title: "Odialang",
    description:
      "A programming language with Odia-style keywords — write code in Odia, compile to JavaScript, and run with Node.js.",
    tags: ["Programming Language", "Node.js", "npm", "Open Source"],
    image: "/projects/odialang.png",
    video: "/projects/odialang.mp4",
    liveUrl: "https://odialang.js.org",
    githubUrl: "https://github.com/jyotishankar04/odialang",
    packageUrl: "https://npmx.dev/package/@devsuvam/odialang",
    npmName: "@devsuvam/odialang",
    content: `## Overview

Odialang is a programming language with **Odia-style keywords** (\`dhara\`, \`dekha\`, \`jadi\`, \`karya\`, \`fera\`, \`sesa\`) — write \`.odia\` programs in Odia, compile them to JavaScript, and run them on Node.js.

## Highlights

- **Custom compiler & CLI** — includes a lexer, parser, and JavaScript compiler with \`odia run\`, \`odia compile\`, \`odia tokens\`, and \`odia ast\` debug commands.
- **Language features** — variables, conditionals, \`while\` and range \`for\` loops, functions, recursion, and nested arrays with \`.length\`.
- **Editor support** — syntax highlighting packages for VS Code, Sublime Text, and Monaco Editor.

Published on npm as \`@devsuvam/odialang\`.`,
  },

  {
    slug: "quickbrain-ai",
    category: "AI & research",
    title: "QuickBrain AI",
    description:
      "AI-powered note-taking and semantic search — find relevant notes with natural-language queries instead of exact keywords.",
    tags: ["Node.js", "Express.js", "PostgreSQL", "Prisma", "LangChain", "Pinecone", "Gemini AI"],
    image: "/projects/quickbrain-ai.png",
    liveUrl: "https://quickbrainai.netlify.app",
    githubUrl: "https://github.com/jyotishankar04/QuickBrainAI",
    content: `## Overview

QuickBrain AI is an AI-powered note-taking and semantic search system that lets users retrieve relevant notes using natural language queries instead of exact keyword matching.

## Highlights

- **RAG pipeline** — LangChain, the Pinecone vector database, embeddings and Gemini AI power document understanding, note summaries and contextual responses.
- **REST APIs** — manage users, notes, uploaded content, metadata and AI-generated outputs.

## Tech Stack

- **Backend:** Node.js, Express.js, PostgreSQL, Prisma
- **AI:** LangChain, Pinecone, Gemini AI`,
  }
]

/** Pinned first, then featured, then the rest in original order. */
export const sortedProjects = () => [
  ...PROJECTS.filter((p) => p.pinned),
  ...PROJECTS.filter((p) => !p.pinned && p.featured),
  ...PROJECTS.filter((p) => !p.pinned && !p.featured),
]

export const getProject = (slug?: string) => PROJECTS.find((p) => p.slug === slug)
