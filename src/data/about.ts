import { CheckCircle2, Code2, Database, Server, type LucideIcon } from "lucide-react"

/** Content for the /about page. Education lives in ./education.ts. */
export const ABOUT = {
  bio: [
    "Full Stack Software Developer with hands-on experience building scalable backend systems, AI-integrated products, and production-ready web applications with Node.js, Express.js, PostgreSQL, and React/Next.js.",
    "Creator of Savedly and founder at P99 Engineering. Experienced in REST API design, modular monoliths, Redis/BullMQ pipelines, Drizzle & Prisma ORMs, AWS deployments, and RAG/agent workflows using LangGraph, LangChain, and pgvector while pursuing an MCA at KIIT University.",
  ],
  photo: "/about.webp",
  skills: [
    "Node.js",
    "Express.js",
    "PostgreSQL / pgvector",
    "React / Next.js",
    "Drizzle & Prisma",
    "Redis & BullMQ",
    "AWS & Docker",
    "LangGraph & LangChain",
  ],
  strengths: [
    {
      icon: Code2,
      title: "Full-Stack Development",
      desc: "Production-ready web apps with React/Next.js, TypeScript, and Node.js",
    },
    {
      icon: Server,
      title: "Backend & APIs",
      desc: "REST APIs, modular monoliths, WebSockets, and BullMQ job pipelines",
    },
    {
      icon: Database,
      title: "Database Management",
      desc: "PostgreSQL, pgvector, Redis, MongoDB, Drizzle ORM, and Prisma",
    },
    {
      icon: CheckCircle2,
      title: "Cloud & AI Integration",
      desc: "AWS, Docker, CI/CD, plus RAG & agent workflows with LangGraph and LangChain",
    },
  ] satisfies { icon: LucideIcon; title: string; desc: string }[],
}
