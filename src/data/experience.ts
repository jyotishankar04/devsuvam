import { USER } from "./site"
import { getProject } from "./projects"

export type ExperienceItemType = {
  id: string
  companyName: string
  website: string
  logo: string
  positions: {
    id: string
    title: string
    employmentPeriod: { start: string; end?: string }
    employmentType?: string
    description?: string
    skills?: string[]
    badge?: string
    caseStudy?: string
    isExpanded?: boolean
  }[]
}

/**
 * Work history — newest first. Dates use "MM.YYYY" or "YYYY"; omit `end` for a current role.
 * `description` is markdown (bullets render as a list).
 */
export const EXPERIENCES: ExperienceItemType[] = [
  {
    id: "p99",
    companyName: "P99 Engineering",
    website: USER.studioUrl,
    logo: "/p99.webp",
    positions: [
      {
        id: "p99-founder",
        title: "Founder & Lead Engineer",
        employmentPeriod: { start: "2026" },
        employmentType: "India",
        description: [
          "- After launching **Savedly**, startup founders asked me to build their products. That’s how P99 Engineering started.",
          "- Builds **SaaS MVPs**, **AI products**, and custom web and mobile software for founders in India and worldwide.",
          "- Owns product scoping, interface design, backend architecture, and production deployment—shipping weekly demos with full source-code and documentation handoff at launch.",
        ].join("\n"),
        skills: ["SaaS MVPs", "AI Products", "Web & Mobile Apps", "System Architecture"],
      },
    ],
  },
  {
    id: "savedly",
    companyName: "Savedly",
    website: getProject("savedly")?.liveUrl ?? "https://savedly.app",
    logo: "/savedly.png",
    positions: [
      {
        id: "savedly-creator",
        title: "Creator & Lead Engineer",
        employmentPeriod: { start: "2026" },
        employmentType: "Open Source",
        description: [
          "- Built an open-source, self-hostable second brain (**savedly.app**) that processes links, notes, videos, screenshots, and PDFs through a **Redis** and **BullMQ** pipeline for automatic summarization, tagging, and embeddings.",
          "- Implemented hybrid keyword + **pgvector** semantic search and **Ask Savedly**, a **LangGraph** conversational agent that answers from saved memories with citations and manages collections directly.",
          "- Integrated **OpenAI**, **Anthropic**, **Groq**, and **Google** AI providers with role-based model routing and API key validation, alongside a PIN-gated vault, link sharing, Docker self-hosting, and a Chrome Manifest V3 extension.",
        ].join("\n"),
        skills: ["Next.js", "TypeScript", "Express.js", "PostgreSQL", "pgvector", "Redis", "BullMQ", "LangGraph", "Docker"],
        badge: "Launching soon",
        caseStudy: getProject("savedly")?.caseStudyUrl,
      },
    ],
  },
  {
    id: "xecurecode",
    companyName: "XecureCode",
    website: "https://xecurecode.in",
    logo: "/xecurecode.ico",
    positions: [
      {
        id: "xecurecode-backend",
        title: "Founding Engineer",
        employmentPeriod: { start: "2026", end: "2026" },
        employmentType: "Bhubaneswar",
        description: [
          "- Led the engineering team to build and ship the first version of the autonomous SRE and decision-layer platform end to end.",
          "- Designed and implemented the **modular monolithic backend architecture**, including **incident ingestion** endpoints and **organization-scoped user management**.",
          "- Built the **complete UI dashboard** for monitoring incidents, inspecting root-cause diagnostics, and managing organization workflows.",
        ].join("\n"),
        skills: ["Modular Monolith", "UI Dashboard", "Incident Ingestion", "Org-Scoped Auth", "Team Leadership"],
      },
    ],
  },
  {
    id: "ansmake",
    companyName: "Ansmake Technologies",
    website: "https://www.linkedin.com/company/ansmake/about/",
    logo: "/ansmake.webp",
    positions: [
      {
        id: "ansmake-fs-intern",
        title: "Software Developer Intern",
        employmentPeriod: { start: "06.2025", end: "08.2025" },
        employmentType: "Remote",
        description: [
          "- Developed **REST API** endpoints, **SQLAlchemy** database models, background tasks, and file-upload pipelines for AI-powered document processing.",
          "- Integrated **OpenAI** and **LangChain** with vector embeddings to power document summarization, semantic retrieval, and conversational question answering.",
          "- Connected backend APIs into a **Next.js** frontend featuring dynamic navigation, file-tree exploration, and real-time chat.",
        ].join("\n"),
        skills: ["Next.js", "SQLAlchemy", "OpenAI", "LangChain", "Vector embeddings"],
        isExpanded: true,
      },
    ],
  },
]

export function formatPeriod({ start, end }: ExperienceItemType["positions"][number]["employmentPeriod"]) {
  function formatDate(date: string) {
    const [month, year] = date.split(".")
    if (!year) return date
    return new Date(Number(year), Number(month) - 1).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    })
  }
  return `${formatDate(start)} → ${end ? formatDate(end) : "Present"}`
}
