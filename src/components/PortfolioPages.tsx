import { type CSSProperties, lazy, Suspense, useRef } from "react"
import { ArrowLeft, ArrowUpRight, Code2, FileText } from "lucide-react"
import ReactMarkdown from "react-markdown"
import { Link } from "react-router"
import { Button } from "@/components/ui/button"

const Lanyard = lazy(() => import("@/components/motion/lanyard"))
import {
  ABOUT,
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCES,
  type ExperienceItemType,
  formatPeriod,
  SKILLS,
  USER,
} from "@/data"

export function AboutPage() {
  const badgeSlotRef = useRef<HTMLDivElement>(null)

  return (
    <section className="catalog-page about-page" aria-labelledby="about-title">
      <header>
        <p className="catalog-eyebrow">
          {USER.location} · {USER.title}
        </p>
        <h1 id="about-title">about.</h1>
      </header>

      <div className="about-hero relative">
        <div className="flex flex-col items-center">
          <div ref={badgeSlotRef} className="h-[310px] w-[220px]" />
          <p className="mt-1 text-center text-[11px] text-[var(--quiet)]">
            Drag to swing · Click to flip
          </p>
        </div>
        <div className="pointer-events-none absolute -inset-x-16 -top-16 -bottom-56 z-20">
          <Suspense fallback={null}>
            <Lanyard
              anchorRef={badgeSlotRef}
              passthrough
              frontImage="/about.webp"
              backImage="/avatar.webp"
              finish="glossy"
              metal="gold"
              cardColor="#141416"
              strapColor="#141416"
              size={0.34}
              strapLength={0.22}
            />
          </Suspense>
        </div>
        <div className="about-bio">
          <p>
            I founded{" "}
            <a className="underline underline-offset-4" href={USER.studioUrl} target="_blank" rel="noopener noreferrer">
              P99 Engineering
            </a>{" "}
            to help founders turn ideas into working products. As lead engineer, I work on everything
            from the first interface to the production backend.
          </p>
          {ABOUT.bio.map(paragraph => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <div className="about-actions">
            <Button asChild size="sm">
              <a
                href={USER.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FileText /> Résumé <ArrowUpRight />
              </a>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link to="/contact">Get in touch</Link>
            </Button>
          </div>
        </div>
      </div>

      <section className="about-section">
        <div className="contact-heading">
          <span className="contact-index">01</span>
          <div>
            <h2>what I do.</h2>
            <p>Core areas where I build and ship.</p>
          </div>
        </div>
        <div className="work-grid">
          {ABOUT.strengths.map(({ title, desc, icon: Icon }) => (
            <div key={title} className="skill-group">
              <Icon size={20} />
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="about-section">
        <div className="contact-heading">
          <span className="contact-index">02</span>
          <div>
            <h2>stack.</h2>
            <p>Tools and technologies I work with.</p>
          </div>
        </div>
        <div className="stack-grid">
          {SKILLS.map(({ name, skills, icon: Icon }) => (
            <div key={name} className="skill-group">
              <h3>
                <Icon size={16} /> {name} <span>{skills.length}</span>
              </h3>
              <ul>
                {skills.map(({ name, color, icon: SkillIcon }) => (
                  <li key={name} style={{ "--brand": color } as CSSProperties}>
                    {SkillIcon ? (
                      <SkillIcon size={22} style={{ color }} />
                    ) : (
                      <Code2 size={22} />
                    )}
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="about-section">
        <div className="contact-heading">
          <span className="contact-index">03</span>
          <div>
            <h2>education.</h2>
            <p>Academic background and certifications.</p>
          </div>
        </div>
        <div className="about-edu-list">
          {EDUCATION.map(item => (
            <div key={item.degree} className="education-row">
              <div>
                <h3>{item.degree}</h3>
                <p>
                  {item.institution}
                  {item.score && ` · ${item.score}`}
                </p>
              </div>
              <span className="dates">{item.duration}</span>
            </div>
          ))}
          {CERTIFICATIONS.map(item => (
            <div key={item.title} className="education-row">
              <div>
                <h3>{item.title}</h3>
                <p>{item.issuer}</p>
              </div>
              <span className="dates">{item.year}</span>
            </div>
          ))}
        </div>
      </section>
    </section>
  )
}

export function CompanyMark({ company }: { company: ExperienceItemType }) {
  return (
    <span className="company-mark" aria-hidden="true">
      <img src={company.logo} alt="" width={44} height={44} />
    </span>
  )
}

export function ExperienceDetails({ position }: { position: ExperienceItemType["positions"][number] }) {
  return (
    <div className="experience-details">
      <div className="project-description">
        <ReactMarkdown>{position.description}</ReactMarkdown>
      </div>
      <div className="experience-skills">
        {position.skills?.map(skill => <span key={skill}>{skill}</span>)}
      </div>
      {position.caseStudy && (
        <a href={position.caseStudy} target="_blank" rel="noopener noreferrer">
          Savedly case study <ArrowUpRight size={15} aria-hidden />
        </a>
      )}
    </div>
  )
}

export function ExperiencePage() {
  return (
    <section
      className="catalog-page experience-page"
      aria-labelledby="experience-title"
    >
      <header>
        <h1 id="experience-title">experience.</h1>
        <p>From building an AI document assistant at Ansmake and leading the first platform build at XecureCode to launching Savedly and P99 Engineering.</p>
      </header>

      <div className="experience-list">
        {EXPERIENCES.flatMap(company =>
          company.positions.map(position => (
            <article key={position.id} className="experience-card">
              <div className="experience-card-head">
                <CompanyMark company={company} />
                <div>
                  <h2>
                    <a href={company.website} target="_blank" rel="noopener noreferrer">
                      {company.companyName} <ArrowUpRight size={16} aria-hidden />
                    </a>
                    {position.badge && (
                      <span className="status-badge">
                        <span className="current-dot" aria-hidden="true" />
                        {position.badge}
                      </span>
                    )}
                  </h2>
                  <p>{position.title} · {position.employmentType}</p>
                </div>
                <span className="dates">
                  {formatPeriod(position.employmentPeriod)}
                </span>
              </div>
              <ExperienceDetails position={position} />
            </article>
          )),
        )}
      </div>

      <div className="experience-footer-link">
        <Link to="/journey">
          View full timeline on Journey <ArrowUpRight size={15} />
        </Link>
      </div>
    </section>
  )
}

export function NotFoundPage() {
  return (
    <section className="catalog-page not-found-page" aria-labelledby="not-found-title">
      <header>
        <p className="catalog-eyebrow">404</p>
        <h1 id="not-found-title">not found.</h1>
        <p>
          The page you’re looking for doesn’t exist or may have moved during the
          redesign.
        </p>
      </header>
      <div className="not-found-actions">
        <Button asChild size="sm">
          <Link to="/">
            <ArrowLeft /> Back home
          </Link>
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link to="/projects">Browse projects</Link>
        </Button>
      </div>
    </section>
  )
}
