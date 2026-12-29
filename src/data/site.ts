import { OutlineGithubIcon } from "@/components/icons/outline/github"
import { OutlineLinkedinIcon } from "@/components/icons/outline/linkedin"
import { OutlineXIcon } from "@/components/icons/outline/x"
import { FaInstagram } from "react-icons/fa6"
import { MdOutlineEmail } from "react-icons/md"

export const USER = {
  firstName: "Jyotishankar",
  displayName: "Jyotishankar Patra",
  username: "jyotishankar04",
  title: "Full Stack Software Developer",
  flipSentences: [
    "Full Stack Software Developer",
    "Building scalable backend systems",
    "Node.js · PostgreSQL · React · AWS",
    "Shipping AI-integrated products with RAG",
  ],
  bio: "Full Stack Software Developer building scalable backend systems and production-ready web applications.",
  location: "Odisha, India",
  timeZone: "Asia/Kolkata",
  email: "jyotishankar.dev@gmail.com",
  phone: "+91-9861250893",
  avatar: "/avatar.webp",
  resumeUrl: "https://drive.google.com/file/d/1M0ESfVfTqpyedf4APVfKUHLKUeO93Xtv/view?usp=sharing",
  calUrl: "https://cal.com/p99-engineering/30min",
  studioUrl: "https://p99engineering.com/",
  githubUrl: "https://github.com/jyotishankar04",
  buyMeACoffeeUrl: "https://buymeacoffee.com/devsuvam1",
  current: {
    title: "MCA Student",
    company: "KIIT University",
    website: "https://kiit.ac.in",
  },
  previous: {
    title: "Software Developer Intern",
    company: "Ansmake Technologies",
  },
} as const

export type SocialLink = {
  name: string
  handle: string
  url: string
  icon: React.ComponentType<{ size?: number }>
}

export const SOCIAL_LINKS: SocialLink[] = [
  {
    name: "GitHub",
    handle: "@jyotishankar04",
    url: "https://github.com/jyotishankar04",
    icon: OutlineGithubIcon,
  },
  {
    name: "LinkedIn",
    handle: "jyotishankar-patra",
    url: "https://linkedin.com/in/jyotishankar-patra",
    icon: OutlineLinkedinIcon,
  },
  {
    name: "X (Twitter)",
    handle: "@devsuvam1",
    url: "https://x.com/devsuvam1",
    icon: OutlineXIcon,
  },
  {
    name: "Instagram",
    handle: "@dev.suvam",
    url: "https://instagram.com/dev.suvam",
    icon: FaInstagram,
  },
  {
    name: "Email",
    handle: USER.email,
    url: `mailto:${USER.email}`,
    icon: MdOutlineEmail,
  },
]
