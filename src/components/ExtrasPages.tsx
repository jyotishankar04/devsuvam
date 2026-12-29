import { useState } from "react"
import { ArrowUpRight, Check, Copy, FileText, Terminal, BarChart3, Coffee } from "lucide-react"
import { ExperienceDetails } from "./PortfolioPages"
import { Link } from "react-router"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  CERTIFICATIONS,
  DAILY_DRIVER,
  EDUCATION,
  EXPERIENCES,
  formatPeriod,
  SETUP,
  SOCIAL_LINKS,
  USER,
  sortedProjects,
} from "@/data"

export function JourneyPage() {
  const projects = sortedProjects()
  const positions = EXPERIENCES.flatMap(company =>
    company.positions.map(pos => ({ company, pos })),
  )

  return (
    <section className="catalog-page journey-page" aria-labelledby="journey-title">
      <header>
        <p className="catalog-eyebrow">Timeline</p>
        <h1 id="journey-title">journey.</h1>
        <p>
          How I got here — from computer science fundamentals and internships to
          building full-stack systems and open-source tools.
        </p>
      </header>

      <div className="timeline">
        {positions.map(({ company, pos }) => (
          <article key={pos.id} className="timeline-item">
            <div className="timeline-period">
              {formatPeriod(pos.employmentPeriod)}
            </div>
            <div className="timeline-marker" aria-hidden="true" />
            <div className="timeline-body">
              <h2>
                {pos.title} at {company.companyName}
              </h2>
              <p className="timeline-sub">
                {pos.employmentType}
              </p>
              <ExperienceDetails position={pos} />
            </div>
          </article>
        ))}

        {EDUCATION.map(item => (
          <article key={item.degree} className="timeline-item">
            <div className="timeline-period">{item.duration}</div>
            <div className="timeline-marker" aria-hidden="true" />
            <div className="timeline-body">
              <h2>{item.degree}</h2>
              <p className="timeline-sub">
                {item.institution}
                {item.score ? ` · ${item.score}` : ""}
              </p>
            </div>
          </article>
        ))}

        <article className="timeline-item">
          <div className="timeline-period">Independent</div>
          <div className="timeline-marker" aria-hidden="true" />
          <div className="timeline-body">
            <h2>Open source &amp; independent builds</h2>
            <p className="timeline-sub">
              Shipping products, developer tools and AI search workflows.
            </p>
            <div className="timeline-projects">
              {projects.map(project => (
                <Link key={project.slug} to={`/projects/${project.slug}`}>
                  <span>{project.title}</span>
                  <span className="timeline-project-cat">{project.category}</span>
                </Link>
              ))}
            </div>
          </div>
        </article>

        {CERTIFICATIONS.length > 0 && (
          <article className="timeline-item">
            <div className="timeline-period">Certifications</div>
            <div className="timeline-marker" aria-hidden="true" />
            <div className="timeline-body">
              <h2>Credentials</h2>
              <ul className="timeline-certs">
                {CERTIFICATIONS.map(cert => (
                  <li key={cert.title}>
                    <strong>{cert.title}</strong>
                    <span>
                      {cert.issuer} · {cert.year}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        )}
      </div>
    </section>
  )
}

export function SetupPage() {
  return (
    <section className="catalog-page setup-page" aria-labelledby="setup-title">
      <header>
        <p className="catalog-eyebrow">Hardware &amp; tools</p>
        <h1 id="setup-title">setup.</h1>
        <p>
          The machine, editor, terminal and apps I use every day to build and
          ship software.
        </p>
      </header>

      <div className="metric setup-driver">
        <h3>Daily driver</h3>
        <strong className="setup-driver-name">{DAILY_DRIVER.name}</strong>
        <dl className="setup-specs">
          {DAILY_DRIVER.specs.map(spec => (
            <div key={spec.label}>
              <dt>{spec.label}</dt>
              <dd>{spec.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="setup-groups">
        {SETUP.map(category => (
          <section key={category.title} className="setup-group">
            <h2>
              {category.title} <span>{category.items.length}</span>
            </h2>
            <div className="setup-cards">
              {category.items.map(item => (
                <div key={item.name} className="setup-card">
                  <div className="setup-card-head">
                    {item.icon && (
                      <item.icon
                        size={20}
                        aria-hidden="true"
                        style={{ color: item.color }}
                      />
                    )}
                    <h3>
                      {item.url ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {item.name} <ArrowUpRight size={14} />
                        </a>
                      ) : (
                        item.name
                      )}
                    </h3>
                  </div>
                  <p>{item.description}</p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  )
}

export function LinksPage() {
  const [copied, setCopied] = useState(false)

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(USER.email)
      setCopied(true)
      toast.success("Email copied")
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error("Could not copy email")
    }
  }

  return (
    <section className="catalog-page links-page" aria-labelledby="links-title">
      <header className="links-header">
        <img src={USER.avatar} alt="" width={68} height={68} />
        <div>
          <h1 id="links-title">{USER.displayName}</h1>
          <p>
            {USER.title} · {USER.location}
          </p>
        </div>
      </header>

      <div className="links-section">
        <h2>Start here</h2>
        <div className="links-stack">
          <div className="link-row link-row-split">
            <a href={`mailto:${USER.email}`} className="link-row-main">
              <strong>Email</strong>
              <span>{USER.email}</span>
            </a>
            <Button
              size="sm"
              variant="outline"
              onClick={copyEmail}
              aria-label="Copy email"
            >
              {copied ? <Check /> : <Copy />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>

          <a
            href={USER.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="link-row"
          >
            <FileText size={17} aria-hidden="true" />
            <div>
              <strong>Résumé</strong>
              <span>PDF on Google Drive</span>
            </div>
            <ArrowUpRight size={15} className="link-row-end" />
          </a>

          <a href={USER.studioUrl} target="_blank" rel="noopener noreferrer" className="link-row">
            <Terminal size={17} aria-hidden="true" />
            <div>
              <strong>P99 Engineering</strong>
              <span>My software development studio</span>
            </div>
            <ArrowUpRight size={15} className="link-row-end" />
          </a>

          <Link to="/projects" className="link-row">
            <Terminal size={17} aria-hidden="true" />
            <div>
              <strong>Projects</strong>
              <span>Things I’ve built and shipped</span>
            </div>
            <ArrowUpRight size={15} className="link-row-end" />
          </Link>

          <Link to="/stats" className="link-row">
            <BarChart3 size={17} aria-hidden="true" />
            <div>
              <strong>Stats</strong>
              <span>GitHub contributions and npm downloads</span>
            </div>
            <ArrowUpRight size={15} className="link-row-end" />
          </Link>
        </div>
      </div>

      <div className="links-section">
        <h2>Elsewhere</h2>
        <div className="links-stack">
          {SOCIAL_LINKS.filter(link => link.url.startsWith("http")).map(
            ({ name, handle, url, icon: Icon }) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="link-row"
              >
                <Icon size={17} />
                <div>
                  <strong>{name}</strong>
                  <span>{handle}</span>
                </div>
                <ArrowUpRight size={15} className="link-row-end" />
              </a>
            ),
          )}
          <a
            href={USER.buyMeACoffeeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="link-row"
          >
            <Coffee size={17} aria-hidden="true" />
            <div>
              <strong>Buy Me a Coffee</strong>
              <span>@devsuvam1</span>
            </div>
            <ArrowUpRight size={15} className="link-row-end" />
          </a>
        </div>
      </div>
    </section>
  )
}

const BUILT_WITH = [
  {
    name: "React",
    description: "UI library powering the client-rendered portfolio.",
    url: "https://react.dev",
  },
  {
    name: "Vite",
    description: "Fast build tooling and development server.",
    url: "https://vite.dev",
  },
  {
    name: "Tailwind CSS",
    description: "Utility-first styling and design tokens.",
    url: "https://tailwindcss.com",
  },
  {
    name: "shadcn/ui",
    description: "Accessible Radix primitives for dialogs, selects and commands.",
    url: "https://ui.shadcn.com",
  },
  {
    name: "Recharts & EvilCharts",
    description: "Animated SVG area charts with custom gradients and patterns.",
    url: "https://evilcharts.com",
  },
  {
    name: "Kanak Kholwal",
    description: "Original portfolio layout, sticky sidebar shell, and Geist Pixel aesthetic inspiration.",
    url: "https://kanakkholwal.eu.org/",
  },
  {
    name: "React Bits",
    description: "Interactive Dome Gallery, Lanyard 3D badge, Decrypted Text, and animations.",
    url: "https://reactbits.dev",
  },
  {
    name: "Three.js",
    description: "WebGL rendering, physical materials, and holographic foil shader for the 3D Lanyard.",
    url: "https://threejs.org",
  },
  {
    name: "beUI",
    description: "Animated outline icons, tabs, copy button, theme toggle, and bouncy accordion.",
    url: "https://beui.dev",
  },
  {
    name: "Geist & Geist Pixel",
    description: "Typography pairing by Vercel.",
    url: "https://vercel.com/font",
  },
  {
    name: "Lucide Icons",
    description: "Consistent interface icons across sections and navigation.",
    url: "https://lucide.dev",
  },
]

export function AttributionPage() {
  return (
    <section
      className="catalog-page attribution-page"
      aria-labelledby="attribution-title"
    >
      <header>
        <p className="catalog-eyebrow">Credits</p>
        <h1 id="attribution-title">attribution.</h1>
        <p>Standing on the shoulders of people who shared their work.</p>
      </header>

      <div className="attribution-prose">
        <p>
          The layout, sticky sidebar shell, Geist Pixel headings and catalogue
          aesthetic are inspired by{" "}
          <a
            href="https://kanakkholwal.eu.org/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Kanak Kholwal
          </a>{" "}
          and his open-source portfolio.
        </p>
      </div>

      <section className="attribution-section">
        <div className="contact-heading">
          <span className="contact-index">01</span>
          <div>
            <h2>built with.</h2>
            <p>{BUILT_WITH.length} · The open source this site runs on.</p>
          </div>
        </div>
        <ul className="attribution-list">
          {BUILT_WITH.map(item => (
            <li key={item.name}>
              <a href={item.url} target="_blank" rel="noopener noreferrer">
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.description}</span>
                </div>
                <ArrowUpRight size={15} />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </section>
  )
}
