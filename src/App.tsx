import { lazy, Suspense, useEffect, useState, type CSSProperties } from "react"
import { Link, Navigate, Route, Routes, useLocation, useNavigationType } from "react-router"
import { AnimatePresence, MotionConfig, motion } from "motion/react"
import {
  ArrowUpRight, BriefcaseBusiness, CalendarDays, ChevronDown, Code2,
  Copy, GraduationCap, Laptop, Mail, Handshake, type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"
import { OutlineUpIcon } from "@/components/icons/outline/up"
import { BouncyAccordion } from "@/components/motion/bouncy-accordion"
import { ButtonLink } from "@/components/motion/button-link"
import { RollText } from "@/components/motion/roll-text"
import { ContactPage } from "@/components/ContactPage"

const StatsPage = lazy(() => import("@/components/StatsPage").then(mod => ({ default: mod.StatsPage })))
const NowPlayingPage = lazy(() => import("@/components/NowPlayingPage").then(mod => ({ default: mod.NowPlayingPage })))
import { BucketListPage } from "@/components/BucketListPage"
import { AttributionPage, JourneyPage, LinksPage, SetupPage } from "@/components/ExtrasPages"
import { AboutPage, CompanyMark, ExperienceDetails, ExperiencePage, NotFoundPage } from "@/components/PortfolioPages"
import { OpenSource } from "@/components/OpenSource"
import { Activity } from "@/components/Activity"
import { useContributions, type Day } from "@/hooks/use-contributions"
import { sections, sectionPath } from "@/data/navigation"
import { Sidebar, Toolbar } from "@/components/Navigation"
import { ViewportRuler } from "@/components/motion/viewport-ruler"
import { LoadingScreen } from "@/components/LoadingScreen"
import { LocalClock, ShortcutsDialog } from "@/components/PlayfulExtras"
import { SpotifyNowPlaying } from "@/components/SpotifyNowPlaying"
import { Writing, WritingPage } from "@/components/Writing"
import { ProjectDetailPage, Projects, ProjectsPage } from "@/components/Projects"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Toaster } from "@/components/ui/sonner"
import { ABOUT, SOCIAL_LINKS, CERTIFICATIONS, DAILY_DRIVER, EDUCATION, EXPERIENCES, formatPeriod, SETUP, SKILLS, USER, getProject } from "@/data"

function Title({ icon: Icon, children, description }: { icon: LucideIcon; children: string; description?: string }) {
  return <div className="section-title"><Icon /><h2>{children.toLowerCase()}.</h2>{description && <p>{description}</p>}</div>
}

const PIXEL_STYLES = [
  { elsh: 0, name: "Square" },
  { elsh: 25, name: "Grid" },
  { elsh: 50, name: "Circle" },
  { elsh: 75, name: "Triangle" },
  { elsh: 100, name: "Line" },
]

function Introduction({ days }: { days: Day[] | null }) {
  const [pixelIndex, setPixelIndex] = useState(0)
  const pixel = PIXEL_STYLES[pixelIndex]

  return (
    <section id="home">
      <div className="identity">
        <img src={USER.avatar} alt="" width={64} height={64} />
        <div>
          <h1
            style={{ "--elsh": pixel.elsh } as CSSProperties}
            onClick={() => {
              const next = (pixelIndex + 1) % PIXEL_STYLES.length
              setPixelIndex(next)
              toast(`Pixel style: ${PIXEL_STYLES[next].name}`)
            }}
            title="Click to morph Geist Pixel style"
          >
            {USER.displayName}
          </h1>
          <p>{USER.location} · {USER.title}</p>
        </div>
      </div>
      <div className="bio">
        <p>
          I’m the founder and lead engineer at{" "}
          <a href={USER.studioUrl} target="_blank" rel="noopener noreferrer">P99 Engineering</a>.
          We build SaaS products, AI applications and custom web and mobile apps for startups.
          I’m also pursuing my MCA at KIIT University.
        </p>
        <p>
          I’m building <a href="#savedly">Savedly</a>, an open-source tool for saving and searching notes,
          links and documents. I also made <a href="#startxkit">StartXKit</a> for scaffolding TypeScript
          backends and <a href="#odialang">Odialang</a> for writing code in Odia.
        </p>
      </div>
      <Activity days={days} />
    </section>
  )
}

function Experience() {
  return (
    <section id="experience">
      <div className="section-title">
        <BriefcaseBusiness />
        <h2>experience.</h2>
        <Link to="/experience">View experience <ArrowUpRight size={15} aria-hidden /></Link>
      </div>
      {EXPERIENCES.flatMap(company => company.positions.map(position => (
        <Collapsible key={position.id}>
          <CollapsibleTrigger className="disclosure">
            <CompanyMark company={company} />
            <span>
              <strong>
                {company.companyName}
                {position.badge && (
                  <span className="status-inline">
                    <span className="current-dot" aria-hidden="true" />
                    {position.badge}
                  </span>
                )}
              </strong>
              {position.title} · {position.employmentType}
            </span>
            <span className="dates">{formatPeriod(position.employmentPeriod)}</span>
            <ChevronDown size={16} />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ExperienceDetails position={position} />
          </CollapsibleContent>
        </Collapsible>
      )))}
    </section>
  )
}

function WorkWithMe() {
  return (
    <section id="work">
      <Title icon={Handshake} description="How I can help your team.">Work with me</Title>
      <p className="work-intro">
        At <a href={USER.studioUrl} target="_blank" rel="noopener noreferrer">P99 Engineering</a>,
        I work directly with founders from the first prototype through launch.
      </p>
      <div className="work-grid">
        {ABOUT.strengths.map(({ title, desc, icon: Icon }) => (
          <div key={title} className="skill-group">
            <Icon size={20} />
            <h3>{title}</h3>
            <p>{desc}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        <ButtonLink size="sm" href={USER.calUrl} target="_blank" rel="noopener noreferrer">
          <CalendarDays size={15} /> Book an intro call
        </ButtonLink>
        <ButtonLink size="sm" variant="outline" href={USER.studioUrl + "contact"} target="_blank" rel="noopener noreferrer">
          Start a project with P99 <ArrowUpRight size={15} />
        </ButtonLink>
      </div>
    </section>
  )
}

function Stack() {
  return (
    <section id="stack">
      <Title icon={Code2} description="Tools I use to build and ship.">Stack</Title>
      <div className="stack-grid">
        {SKILLS.map(({ name, skills, icon: Icon }) => (
          <div key={name} className="skill-group">
            <h3><Icon size={16} /> {name} <span>{skills.length}</span></h3>
            <ul>
              {skills.map(({ name, color, icon: SkillIcon }) => (
                <li key={name} style={{ "--brand": color } as CSSProperties}>
                  {SkillIcon ? <SkillIcon size={22} style={{ color }} /> : <Code2 size={22} />}
                  {name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

function Education() {
  return (
    <section id="education">
      <Title icon={GraduationCap}>Education</Title>
      {EDUCATION.map(item => (
        <div key={item.degree} className="education-row">
          <div>
            <h3>{item.degree}</h3>
            <p>{item.institution}{item.score && ` · ${item.score}`}</p>
          </div>
          <span className="dates">{item.duration}</span>
        </div>
      ))}
      <Collapsible>
        <CollapsibleTrigger className="disclosure"><strong>Certifications</strong><ChevronDown size={16} /></CollapsibleTrigger>
        <CollapsibleContent>
          {CERTIFICATIONS.map(item => (
            <div key={item.title} className="education-row">
              <div><h3>{item.title}</h3><p>{item.issuer}</p></div>
              <span className="dates">{item.year}</span>
            </div>
          ))}
        </CollapsibleContent>
      </Collapsible>
    </section>
  )
}

function Setup() {
  return (
    <section id="setup">
      <Title icon={Laptop}>Setup</Title>
      <div className="education-row">
        <div>
          <h3>{DAILY_DRIVER.name}</h3>
          <p>{DAILY_DRIVER.specs.map(spec => spec.value).join(" · ")}</p>
        </div>
      </div>
      <BouncyAccordion
        className="setup-accordion"
        classNames={{
          item: "bg-background",
          trigger: "px-0 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
          title: "text-sm",
          description: "divide-y divide-dashed divide-line",
        }}
        items={SETUP.map(category => ({
          id: category.title,
          title: category.title,
          description: category.items.map(item => (
            <div key={item.name} className="flex items-start gap-3 py-3">
              {item.icon && <item.icon aria-hidden size={20} className="mt-0.5 shrink-0" style={{ color: item.color }} />}
              <div>
                <h3 className="font-medium text-foreground">
                  {item.url ? (
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1">
                      {item.name} <ArrowUpRight size={15} aria-hidden />
                    </a>
                  ) : item.name}
                </h3>
                <p className="mt-1">{item.description}</p>
              </div>
            </div>
          )),
        }))}
      />
    </section>
  )
}

function Contact() {
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(USER.email)
      toast.success("Email copied")
    } catch {
      toast.error("Could not copy email")
    }
  }

  return (
    <section id="contact">
      <Title icon={Mail}>Contact</Title>
      <div className="flex flex-wrap items-center gap-2">
        <a className="email" href={`mailto:${USER.email}`}>{USER.email}<ArrowUpRight size={16} /></a>
        <Button size="icon" variant="ghost" onClick={copyEmail} aria-label="Copy email"><Copy /></Button>
      </div>
    </section>
  )
}

function SiteFooter() {
  return (
    <div className="site-footer">
      <div className="footer-columns">
        <div>
          <strong>jyotishankar.</strong>
          <p>{USER.title}</p>
          <p>{USER.location}</p>
        </div>
        {[sections.slice(0, 5), sections.slice(5)].map((links, i) => (
          <div key={i}>
            <h3>{i ? "More" : "Site"}</h3>
            {links.map(item => <Link key={item.id} to={sectionPath(item.id)}><RollText>{item.label}</RollText></Link>)}
          </div>
        ))}
        <div>
          <h3>Elsewhere</h3>
          {SOCIAL_LINKS.slice(0, 4).map(item => <a key={item.url} href={item.url} target="_blank" rel="noopener noreferrer"><RollText>{item.name}</RollText></a>)}
          <a href={USER.resumeUrl} target="_blank" rel="noopener noreferrer"><RollText>Résumé</RollText></a>
        </div>
      </div>
      <footer>
        <span className="flex flex-wrap items-center gap-3">
          <span>© {new Date().getFullYear()} {USER.displayName}</span>
          <LocalClock />
        </span>
        <button onClick={() => window.scrollTo({ top: 0 })}><RollText>Back to top</RollText> <OutlineUpIcon size={14} /></button>
      </footer>
    </div>
  )
}

function HomePage() {
  const days = useContributions()
  return (
    <>
      <Introduction days={days} />
      <Projects />
      <Experience />
      <WorkWithMe />
      <Stack />
      <Writing />
      <OpenSource days={days} />
      <Education />
      <Setup />
      <Contact />
    </>
  )
}

export default function App() {
  const location = useLocation()
  const { pathname, hash } = location
  const navigation = useNavigationType()
  const cleanPath = pathname.replace(/\/$/, "")
  const projectSlug = cleanPath.startsWith("/projects/") ? cleanPath.slice("/projects/".length) : undefined
  const activeProject = projectSlug ? getProject(projectSlug) : undefined
  const page = projectSlug
    ? sections.find(item => item.id === "projects")
    : sections.find(item => sectionPath(item.id) === cleanPath && item.id !== "home")
  const [current, setCurrent] = useState("home")

  useEffect(() => {
    document.title = activeProject
      ? `${activeProject.title} — ${USER.displayName}`
      : page
        ? `${page.label} — ${USER.displayName}`
        : `${USER.displayName} — ${USER.title}`
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
    } else if (navigation !== "POP") {
      window.scrollTo({ top: 0, behavior: "instant" })
    }
  }, [hash, pathname, navigation, page, activeProject])

  useEffect(() => {
    if (page) return
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"))
    function update() {
      const visible = sections.filter(section => section.getBoundingClientRect().top <= 100)
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      setCurrent(atBottom ? "contact" : visible.at(-1)?.id ?? "home")
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [page])

  const active = page?.id ?? current
  return (
    <MotionConfig reducedMotion="user">
      <ViewportRuler />
      <LoadingScreen />
      <div className="portfolio">
        <Sidebar current={active} />
        <div className="content">
          <Toolbar current={active} />
          <div className="mobile-spotify">
            <SpotifyNowPlaying />
          </div>
          <main>
            <AnimatePresence
              mode="wait"
              initial={false}
              onExitComplete={() => {
                if (!hash && navigation !== "POP") {
                  window.scrollTo({ top: 0, behavior: "instant" })
                }
              }}
            >
              <motion.div
                key={cleanPath || "/"}
                className="page-transition"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              >
                <Routes location={location}>
                  <Route path="/" element={<HomePage />} />
                  <Route
                    path="/stats"
                    element={
                      <Suspense fallback={<section className="catalog-page text-sm text-[var(--quiet)]">Loading stats…</section>}>
                        <StatsPage />
                      </Suspense>
                    }
                  />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/writing" element={<WritingPage />} />
                  <Route path="/blogs" element={<Navigate to="/writing" replace />} />
                  <Route path="/projects" element={<ProjectsPage />} />
                  <Route path="/projects/:slug" element={<ProjectDetailPage />} />
                  <Route path="/journey" element={<JourneyPage />} />
                  <Route path="/bucket-list" element={<BucketListPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/experience" element={<ExperiencePage />} />
                  <Route path="/setup" element={<SetupPage />} />
                  <Route path="/links" element={<LinksPage />} />
                  <Route path="/attribution" element={<AttributionPage />} />
                  <Route
                    path="/now-playing"
                    element={
                      <Suspense fallback={<section className="catalog-page text-sm text-[var(--quiet)]">Loading player…</section>}>
                        <NowPlayingPage />
                      </Suspense>
                    }
                  />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </motion.div>
            </AnimatePresence>
          </main>
          <SiteFooter />
        </div>
        <Toaster />
        <ShortcutsDialog />
      </div>
    </MotionConfig>
  )
}
