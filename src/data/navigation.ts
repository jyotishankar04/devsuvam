import {
  ChartNoAxesCombined,
  ListChecks,
  Compass,
  Heart,
  Laptop,
  Link2,
  PenLine,
  UserRound,
  BriefcaseBusiness,
} from "lucide-react"
import { OutlineHomeIcon } from "@/components/icons/outline/home"
import { OutlineMessagesIcon } from "@/components/icons/outline/messages"
import { OutlineGitBranchIcon } from "@/components/icons/outline/git-branch"
import { BUCKET_YEAR } from "./bucket-list"

export const sections = [
  { label: "Home", id: "home", icon: OutlineHomeIcon },
  { label: "Projects", id: "projects", icon: OutlineGitBranchIcon },
  { label: "Writing", id: "writing", icon: PenLine },
  { label: "Stats", id: "stats", icon: ChartNoAxesCombined },
  { label: "Contact", id: "contact", icon: OutlineMessagesIcon },
  { label: "Journey", id: "journey", icon: Compass },
  { label: `${BUCKET_YEAR} bucket list`, id: "bucket-list", icon: ListChecks },
  { label: "About", id: "about", icon: UserRound },
  { label: "Experience", id: "experience", icon: BriefcaseBusiness },
  { label: "Setup", id: "setup", icon: Laptop },
  { label: "Links", id: "links", icon: Link2 },
  { label: "Attribution", id: "attribution", icon: Heart },
]

export function sectionPath(id: string) {
  if (id === "home") return "/"
  return `/${id}`
}
