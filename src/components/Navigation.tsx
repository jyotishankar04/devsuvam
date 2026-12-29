import { useEffect, useState, type ComponentType } from "react"
import * as DropdownMenu from "@radix-ui/react-dropdown-menu"
import { ArrowUpRight, ChevronDown, Copy, FileText, Layers, Link2, Search, Shuffle, Sparkles, SunMoon } from "lucide-react"
import { Link, useLocation, useNavigate } from "react-router"
import { toast } from "sonner"
import { sections, sectionPath } from "@/data/navigation"
import { OutlineGitBranchIcon } from "@/components/icons/outline/git-branch"
import { RollIcon, RollText } from "@/components/motion/roll-text"
import { ThemeToggle } from "@/components/motion/theme-toggle"
import { LocalClock } from "@/components/PlayfulExtras"
import { SpotifyNowPlaying } from "@/components/SpotifyNowPlaying"
import { SOCIAL_LINKS, USER, sortedProjects, sortedPosts } from "@/data"
import { Button } from "@/components/ui/button"
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

const articles = sortedPosts()

function SocialLinks() {
  return (
    <div className="social-links">
      {SOCIAL_LINKS.slice(0, 4).map(({ name, url, icon: Icon }) => (
        <Tooltip key={name}>
          <TooltipTrigger asChild>
            <a href={url} aria-label={name} target="_blank" rel="noopener noreferrer">
              <RollIcon><Icon size={17} /></RollIcon>
            </a>
          </TooltipTrigger>
          <TooltipContent sideOffset={5}>{name}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  )
}

function NavLinks({ current, onSelect }: { current: string; onSelect?: () => void }) {
  return (
    <nav aria-label="Portfolio" className="nav-links">
      {sections.map(({ label, id, icon: Icon }) => (
        <div key={id}>
          {id === "journey" && <p className="extras-label">More</p>}
          <Link to={sectionPath(id)} onClick={onSelect} aria-current={current === id ? "location" : undefined}>
            <Icon size={16} strokeWidth={1.6} /> <RollText>{label}</RollText>
            {id === "projects" && <span>{sortedProjects().length}</span>}
            {id === "writing" && articles.length > 0 && <span>{articles.length}</span>}
          </Link>
        </div>
      ))}
    </nav>
  )
}

export function Sidebar({ current }: { current: string }) {
  return (
    <aside className="sidebar">
      <Link className="profile" to="/">
        <img alt="" src={USER.avatar} width={96} height={96} />
        <strong>jyotishankar<span>.</span></strong>
      </Link>
      <p>Full stack developer building web apps, APIs and open-source tools.</p>
      <LocalClock className="mt-1" />
      <SpotifyNowPlaying />
      <div className="sidebar-nav">
        <p>Navigation</p>
        <NavLinks current={current} />
      </div>
      <div className="sidebar-end gap-2">
        <SocialLinks />
        <a
          href={USER.resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[13px]"
        >
          <RollText>Résumé</RollText> <ArrowUpRight size={14} />
        </a>
      </div>
    </aside>
  )
}

type SearchScope = "all" | "pages" | "projects" | "links"

const SEARCH_SCOPES: { id: SearchScope; label: string; icon: ComponentType<{ size?: number }> }[] = [
  { id: "all", label: "All", icon: Layers },
  { id: "pages", label: "Pages", icon: FileText },
  { id: "projects", label: "Projects", icon: OutlineGitBranchIcon },
  { id: "links", label: "Links", icon: Link2 },
]

function SearchMenu() {
  const [open, setOpen] = useState(false)
  const [scope, setScope] = useState<SearchScope>("all")
  const navigate = useNavigate()
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen(value => !value)
      }
    }
    window.addEventListener("keydown", shortcut)
    return () => window.removeEventListener("keydown", shortcut)
  }, [])

  function go(path: string) {
    setOpen(false)
    navigate(path)
  }

  return (
    <>
      <Button variant="ghost" className="search-button" onClick={() => setOpen(true)} aria-label="Search">
        <Search size={16} /><span>Search</span><kbd>Ctrl</kbd><kbd>K</kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={value => {
          setOpen(value)
          if (!value) setScope("all")
        }}
        title="Search portfolio"
        showCloseButton={false}
        className="sm:max-w-[600px] rounded-2xl border border-border/80 bg-surface p-2.5 shadow-2xl"
      >
        <div className="flex items-center gap-2 mb-2.5">
          <CommandInput
            placeholder="Jump to a page, project or link…"
            wrapperClassName="flex-1 h-10 rounded-xl border border-border/60 bg-background/70 px-3"
          />
          <div
            role="group"
            aria-label="Filter results"
            className="flex items-center gap-0.5 rounded-xl border border-border/60 bg-background/70 p-1 shrink-0"
          >
            {SEARCH_SCOPES.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-label={label}
                aria-pressed={scope === id}
                onClick={() => setScope(id)}
                className={
                  scope === id
                    ? "grid size-7 place-items-center rounded-lg bg-muted text-foreground"
                    : "grid size-7 place-items-center rounded-lg text-muted-foreground hover:text-foreground"
                }
              >
                <Icon size={15} />
              </button>
            ))}
          </div>
        </div>
        <CommandList className="rounded-xl border border-border/50 bg-background/80 p-1 max-h-[min(58dvh,360px)]">
          <CommandEmpty>No results found.</CommandEmpty>
          {(scope === "all" || scope === "pages") && (
            <CommandGroup heading="Pages">
              {sections.map(({ label, id, icon: Icon }) => (
                <CommandItem key={id} value={label} onSelect={() => go(sectionPath(id))} className="rounded-lg">
                  <Icon /> {label}
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {scope === "all" && (
            <CommandGroup heading="Quick Actions">
              <CommandItem
                value="Switch theme toggle dark light"
                onSelect={() => {
                  setOpen(false)
                  document.querySelector<HTMLButtonElement>("[data-theme-toggle]")?.click()
                }}
                className="rounded-lg"
              >
                <SunMoon /> Switch theme
                <kbd className="ml-auto rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">T</kbd>
              </CommandItem>
              <CommandItem
                value="Copy email address"
                onSelect={() => {
                  setOpen(false)
                  void navigator.clipboard?.writeText(USER.email).then(() => {
                    toast.success("Email copied to clipboard")
                  })
                }}
                className="rounded-lg"
              >
                <Copy /> Copy email
                <span className="ml-auto text-xs text-muted-foreground">{USER.email}</span>
              </CommandItem>
              <CommandItem
                value="Random project surprise"
                onSelect={() => {
                  const list = sortedProjects()
                  const pick = list[Math.floor(Math.random() * list.length)]
                  if (pick) go(`/projects/${pick.slug}`)
                }}
                className="rounded-lg"
              >
                <Shuffle /> Random project
              </CommandItem>
              <CommandItem
                value="Toggle pixel mode font"
                onSelect={() => {
                  setOpen(false)
                  const enabled = document.documentElement.classList.toggle("pixel-mode")
                  toast(enabled ? "Pixel mode enabled" : "Pixel mode disabled")
                }}
                className="rounded-lg"
              >
                <Sparkles /> Toggle pixel mode
              </CommandItem>
            </CommandGroup>
          )}
          {(scope === "all" || scope === "projects") && (
            <CommandGroup heading="Projects">
              {sortedProjects().map(project => (
                <CommandItem key={project.slug} value={[project.title, ...project.tags].join(" ")} onSelect={() => go(`/projects/${project.slug}`)} className="rounded-lg">
                  <OutlineGitBranchIcon /> {project.title}
                  <span className="ml-auto text-xs text-muted-foreground">{project.category}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {scope === "all" && articles.length > 0 && (
            <CommandGroup heading="Writing">
              {articles.map(post => (
                <CommandItem key={post.url} value={[post.title, ...(post.tags ?? [])].join(" ")} onSelect={() => {
                  setOpen(false)
                  window.open(post.url, "_blank", "noopener,noreferrer")
                }} className="rounded-lg">
                  {post.title} <ArrowUpRight className="ml-auto" />
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {(scope === "all" || scope === "links") && (
            <CommandGroup heading="Links">
              {SOCIAL_LINKS.map(({ name, handle, url, icon: Icon }) => (
                <CommandItem
                  key={name}
                  value={`${name} ${handle}`}
                  onSelect={() => {
                    setOpen(false)
                    window.open(url, url.startsWith("http") ? "_blank" : "_self", "noopener,noreferrer")
                  }}
                  className="rounded-lg"
                >
                  <Icon size={15} /> {name}
                  <span className="ml-auto text-xs text-muted-foreground">{handle}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
        <div className="flex items-center justify-between px-1.5 pt-2.5 pb-0.5 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-3">
            <span>↑ ↓ Move</span>
            <span>↵ Open</span>
          </div>
          <span>Esc Close</span>
        </div>
      </CommandDialog>
    </>
  )
}

const MOBILE_MENU_GROUPS: { label: string; ids: string[] }[] = [
  { label: "Pages", ids: ["home", "writing", "contact"] },
  { label: "Work", ids: ["projects", "experience", "stats"] },
  { label: "Extras", ids: ["journey", "bucket-list", "about", "setup", "links", "attribution"] },
]

const sectionById = new Map(sections.map(section => [section.id, section]))

function MobileMenu({ current }: { current: string }) {
  const [open, setOpen] = useState(false)
  const currentSection = sectionById.get(current)
  const currentLabel = currentSection ? currentSection.label.toLowerCase() : "home"

  return (
    <div className="mobile-nav">
      <Link to="/" className="mobile-brand">
        {currentLabel}
      </Link>
      <DropdownMenu.Root open={open} onOpenChange={setOpen}>
        <DropdownMenu.Trigger asChild>
          <button
            type="button"
            className="mobile-menu-trigger"
            aria-label="Toggle navigation menu"
          >
            menu
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={open ? "rotate-180 transition-transform duration-150" : "transition-transform duration-150"}
            />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="start"
            sideOffset={10}
            collisionPadding={12}
            className="mobile-menu-panel"
          >
            {MOBILE_MENU_GROUPS.map((group, groupIndex) => (
              <DropdownMenu.Group key={group.label}>
                {groupIndex > 0 && <DropdownMenu.Separator className="mobile-menu-separator" />}
                <DropdownMenu.Label className="mobile-menu-group-label">
                  {group.label}
                </DropdownMenu.Label>
                {group.ids.map(id => {
                  const section = sectionById.get(id)
                  if (!section) return null
                  const Icon = section.icon
                  const active = current === id
                  return (
                    <DropdownMenu.Item key={id} asChild>
                      <Link
                        to={sectionPath(id)}
                        aria-current={active ? "location" : undefined}
                        className="mobile-menu-item"
                        onClick={() => setOpen(false)}
                      >
                        <Icon size={15} strokeWidth={1.6} />
                        <span>{section.label}</span>
                        {active && <span className="mobile-menu-dot" aria-hidden="true" />}
                      </Link>
                    </DropdownMenu.Item>
                  )
                })}
              </DropdownMenu.Group>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  )
}

export function Toolbar({ current }: { current: string }) {
  const { pathname } = useLocation()

  return (
    <header className="toolbar">
      <MobileMenu current={current} />
      <span className="path-label">
        <Link to="/" aria-label="Home">~</Link>
        {pathname.split("/").filter(Boolean).map((segment, index, parts) => {
          const to = "/" + parts.slice(0, index + 1).join("/")
          const isLast = index === parts.length - 1
          return (
            <span key={to}>
              {" / "}
              {isLast ? <span className="text-foreground">{segment}</span> : <Link to={to}>{segment}</Link>}
            </span>
          )
        })}
      </span>
      <SearchMenu />
      <SocialLinks />
      <a
        href={USER.resumeUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Résumé"
        className="mobile-resume-link"
      >
        <FileText size={16} />
      </a>
      <ThemeToggle variant="circle" start="top-right" />
    </header>
  )
}
