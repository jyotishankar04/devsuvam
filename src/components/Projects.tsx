import { lazy, Suspense, useState, type MouseEvent } from "react"
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react"
import {
  ArrowLeft,
  ArrowUpRight,
  Globe,
  LayoutGrid,
  ListFilter,
  Package,
  Terminal,
} from "lucide-react"
import ReactMarkdown from "react-markdown"
import { Link, useParams, useSearchParams } from "react-router"
import { OutlineGithubIcon } from "@/components/icons/outline/github"
import { OutlineNextIcon } from "@/components/icons/outline/next"
import { Button } from "@/components/ui/button"

const DomeGallery = lazy(() => import("@/components/motion/dome-gallery"))
const OdialangPlayground = lazy(() =>
  import("@/components/OdialangPlayground").then(mod => ({ default: mod.OdialangPlayground })),
)
import {
  getProject,
  projectCategories,
  sortedProjects,
  type Project,
} from "@/data"

const projects = sortedProjects()

function ProjectRow({ project, grid }: { project: Project; grid: boolean }) {
  const [hovered, setHovered] = useState(false)
  const [videoReady, setVideoReady] = useState(false)
  const showVideo = grid && hovered && Boolean(project.video)
  const cursorX = useMotionValue(0)
  const cursorY = useMotionValue(0)
  const smoothX = useSpring(cursorX, { stiffness: 320, damping: 28, mass: 0.4 })
  const smoothY = useSpring(cursorY, { stiffness: 320, damping: 28, mass: 0.4 })

  function pointerOffset(event: MouseEvent<HTMLAnchorElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    return {
      x: event.clientX - rect.left - rect.width / 2,
      y: event.clientY - rect.top - rect.height / 2,
    }
  }

  return (
    <Link
      to={`/projects/${project.slug}`}
      id={project.slug}
      className={grid ? "project-card" : "project-row"}
      onMouseEnter={event => {
        if (!grid) {
          const offset = pointerOffset(event)
          cursorX.jump(offset.x)
          cursorY.jump(offset.y)
          smoothX.jump(offset.x)
          smoothY.jump(offset.y)
        }
        setHovered(true)
      }}
      onMouseMove={event => {
        if (grid) return
        const offset = pointerOffset(event)
        cursorX.set(offset.x)
        cursorY.set(offset.y)
      }}
      onMouseLeave={() => {
        setHovered(false)
        setVideoReady(false)
      }}
      onFocus={() => {
        cursorX.jump(0)
        cursorY.jump(0)
        smoothX.jump(0)
        smoothY.jump(0)
        setHovered(true)
      }}
      onBlur={() => setHovered(false)}
    >
      {grid && (
        <div className="project-preview">
          <img
            src={project.image}
            alt={project.title + " preview"}
            loading="lazy"
            onError={event => {
              event.currentTarget.hidden = true
            }}
          />
          {showVideo && (
            <video
              src={project.video}
              poster={project.image}
              autoPlay
              loop
              muted
              playsInline
              aria-hidden="true"
              onCanPlay={() => setVideoReady(true)}
              style={{ opacity: videoReady ? 1 : 0, transition: "opacity .18s ease" }}
            />
          )}
        </div>
      )}
      <div className="project-row-head">
        <h3>
          <span>{project.title}</span>
          {(project.status || project.pinned) && (
            <span className="status-inline">
              <span className="current-dot" aria-hidden="true" />
              {project.status ?? "Active"}
            </span>
          )}
        </h3>
        <span className="project-meta">
          {project.category}
        </span>
      </div>
      <p className="project-summary">{project.description}</p>
      <p className="tags">{project.tags.join(" / ")}</p>
      <AnimatePresence>
        {!grid && hovered && (
          <span className="project-hover-anchor" aria-hidden="true">
            <motion.span
              className="project-hover-preview"
              style={{ x: smoothX, y: smoothY }}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              <img
                src={project.image}
                alt=""
                onError={event => {
                  event.currentTarget.hidden = true
                }}
              />
              {project.video && (
                <video
                  src={project.video}
                  poster={project.image}
                  autoPlay
                  loop
                  muted
                  playsInline
                  onCanPlay={() => setVideoReady(true)}
                  style={{ opacity: videoReady ? 1 : 0, transition: "opacity .18s ease" }}
                />
              )}
            </motion.span>
          </span>
        )}
      </AnimatePresence>
    </Link>
  )
}

function ProjectList({
  items,
  grid = false,
}: {
  items: Project[]
  grid?: boolean
}) {
  return (
    <div className={grid ? "project-list project-grid" : "project-list"}>
      {items.map(project => (
        <ProjectRow key={project.slug} project={project} grid={grid} />
      ))}
    </div>
  )
}

export function Projects() {
  return (
    <section id="projects">
      <div className="section-title">
        <Terminal />
        <h2>projects.</h2>
        <span>{projects.length}</span>
        <p>Projects I’ve built and shipped.</p>
        <Link to="/projects">
          All projects <OutlineNextIcon size={15} />
        </Link>
      </div>
      <ProjectList items={projects} />
    </section>
  )
}

export function ProjectsPage() {
  const [params, setParams] = useSearchParams()
  const category =
    projectCategories.find(name => name === params.get("category")) ?? "All"
  const viewMode = params.get("view") === "grid"
    ? "grid"
    : params.get("view") === "dome"
      ? "dome"
      : "list"
  const grid = viewMode === "grid"

  function changeFilter(key: "category" | "view", value: string) {
    const next = new URLSearchParams(params)
    if (value === "All" || value === "list") next.delete(key)
    else next.set(key, value)
    setParams(next)
  }

  const filtered =
    category === "All"
      ? projects
      : projects.filter(project => project.category === category)

  return (
    <section className="catalog-page" aria-labelledby="projects-title">
      <header>
        <p className="catalog-eyebrow">{projects.length} projects</p>
        <h1 id="projects-title">projects.</h1>
        <p>
          Web apps, developer tools and experiments I’ve built end to end, from
          an Odia programming language to a searchable personal library.
        </p>
      </header>
      <div className="catalog-controls">
        <div role="group" aria-label="Filter by category">
          {["All", ...projectCategories].map(name => (
            <button
              key={name}
              aria-pressed={category === name}
              onClick={() => changeFilter("category", name)}
            >
              {name}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Layout">
          <button
            aria-pressed={viewMode === "list"}
            onClick={() => changeFilter("view", "list")}
          >
            <ListFilter size={16} /> List
          </button>
          <button
            aria-pressed={viewMode === "grid"}
            onClick={() => changeFilter("view", "grid")}
          >
            <LayoutGrid size={16} /> Grid
          </button>
          <button
            aria-pressed={viewMode === "dome"}
            onClick={() => changeFilter("view", "dome")}
          >
            <Globe size={16} /> Dome
          </button>
        </div>
      </div>

      {viewMode === "dome" ? (
        <div className="space-y-2.5">
          <div className="h-[460px] w-full overflow-hidden rounded-2xl border border-[var(--rule)] sm:h-[540px]">
            <Suspense fallback={<div className="grid h-full place-items-center text-xs text-[var(--quiet)]">Loading 3D dome…</div>}>
              <DomeGallery
                images={filtered.map(project => ({
                  src: project.image,
                  alt: project.title,
                  href: `/projects/${project.slug}`,
                }))}
                segments={16}
                fit={0.88}
                minRadius={620}
                grayscale
                imageBorderRadius="14px"
                openedImageWidth="680px"
                openedImageHeight="380px"
                openedImageBorderRadius="18px"
              />
            </Suspense>
          </div>
          <p className="text-center text-xs text-[var(--quiet)]">
            Drag to spin the dome · Click any tile to enlarge · Esc or click outside to close
          </p>
        </div>
      ) : category === "All" && !grid ? (
        projectCategories.map(name => {
          const items = projects.filter(project => project.category === name)
          if (!items.length) return null
          return (
            <section key={name} className="project-group">
              <h2>
                {name} <span>{items.length}</span>
              </h2>
              <ProjectList items={items} grid={grid} />
            </section>
          )
        })
      ) : (
        <ProjectList items={filtered} grid={grid} />
      )}
    </section>
  )
}

export function ProjectDetailPage() {
  const { slug } = useParams()
  const project = getProject(slug)

  if (!project) {
    return (
      <section className="catalog-page project-detail">
        <Link to="/projects" className="back-link">
          <ArrowLeft size={15} /> projects
        </Link>
        <header>
          <h1>not found.</h1>
          <p>That project doesn’t exist or may have been moved.</p>
        </header>
        <Button asChild size="sm" variant="outline">
          <Link to="/projects">Browse all projects</Link>
        </Button>
      </section>
    )
  }

  const index = projects.findIndex(item => item.slug === project.slug)
  const previous = index > 0 ? projects[index - 1] : null
  const next = index < projects.length - 1 ? projects[index + 1] : null

  return (
    <section
      className="catalog-page project-detail"
      aria-labelledby="project-title"
    >
      <Link to="/projects" className="back-link">
        <ArrowLeft size={15} /> projects
      </Link>

      <header className="project-detail-header">
        <div className="project-detail-meta">
          <span>{project.category}</span>
          {(project.status || project.pinned) && (
            <span className="status-badge">
              <span className="current-dot" aria-hidden="true" />
              {project.status ?? "In Progress"}
            </span>
          )}
        </div>
        <h1 id="project-title">{project.title}</h1>
        <p>{project.description}</p>
        <div className="project-detail-actions">
          {project.liveUrl && (
            <Button asChild size="sm">
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Website <ArrowUpRight />
              </a>
            </Button>
          )}
          {project.caseStudyUrl && (
            <Button asChild size="sm" variant="outline">
              <a href={project.caseStudyUrl} target="_blank" rel="noopener noreferrer">
                P99 case study <ArrowUpRight />
              </a>
            </Button>
          )}
          {project.githubUrl && (
            <Button asChild size="sm" variant="outline">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <OutlineGithubIcon /> Source
              </a>
            </Button>
          )}
          {project.packageUrl && (
            <Button asChild size="sm" variant="outline">
              <a
                href={project.packageUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Package /> Package
              </a>
            </Button>
          )}
        </div>
      </header>

      <div className="project-detail-media">
        {project.video ? (
          <video
            src={project.video}
            poster={project.image}
            autoPlay
            loop
            muted
            playsInline
            controls
          />
        ) : (
          <img
            src={project.image}
            alt={project.title + " preview"}
            onError={event => {
              event.currentTarget.hidden = true
            }}
          />
        )}
      </div>

      {project.slug === "odialang" && (
        <Suspense fallback={<div className="my-8 h-[420px] rounded-2xl border border-[var(--rule)] bg-[var(--card)]" />}>
          <OdialangPlayground />
        </Suspense>
      )}

      {project.content && (
        <article className="project-description project-detail-body">
          <ReactMarkdown>{project.content}</ReactMarkdown>
        </article>
      )}

      <div className="project-detail-stack">
        <h2>Tech stack</h2>
        <ul>
          {project.tags.map(tag => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </div>

      {(previous || next) && (
        <nav className="project-pager" aria-label="More projects">
          <div>
            {previous && (
              <Link to={`/projects/${previous.slug}`}>
                <span>Previous</span>
                <strong>{previous.title}</strong>
              </Link>
            )}
          </div>
          <div className="pager-next">
            {next && (
              <Link to={`/projects/${next.slug}`}>
                <span>Next</span>
                <strong>{next.title}</strong>
              </Link>
            )}
          </div>
        </nav>
      )}
    </section>
  )
}
