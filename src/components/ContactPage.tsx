import { useEffect, useState } from "react"
import { ArrowUpRight, CalendarDays, Check, Clock, Copy, FileText, Mail } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { RollText } from "@/components/motion/roll-text"
import { SOCIAL_LINKS, USER } from "@/data"

function useLocalTime(timeZone: string) {
  const [now, setNow] = useState(() =>
    new Date().toLocaleTimeString("en-US", {
      timeZone,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }),
  )

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(
        new Date().toLocaleTimeString("en-US", {
          timeZone,
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }),
      )
    }, 30_000)
    return () => window.clearInterval(id)
  }, [timeZone])

  return now
}

export function ContactPage() {
  const [copied, setCopied] = useState(false)
  const localTime = useLocalTime(USER.timeZone)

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
    <section className="catalog-page contact-page" aria-labelledby="contact-title">
      <section className="contact-block">
        <div className="contact-heading">
          <span className="contact-index">01</span>
          <div>
            <h1 id="contact-title">contact.</h1>
            <p>
              Email is the quickest way to reach me. Feel free to write about
              engineering roles, collaborations or open-source work.
            </p>
          </div>
        </div>
        <div className="contact-card">
          <div>
            <span className="contact-card-label">Direct email</span>
            <a className="contact-email" href={`mailto:${USER.email}`}>
              {USER.email}
            </a>
          </div>
          <div className="contact-card-actions">
            <Button
              size="sm"
              variant="outline"
              onClick={copyEmail}
              aria-label="Copy email"
            >
              {copied ? <Check /> : <Copy />}
              {copied ? "Copied" : "Copy"}
            </Button>
            <Button asChild size="sm">
              <a href={`mailto:${USER.email}`}>
                <Mail /> <RollText>Write an email</RollText>
              </a>
            </Button>
          </div>
        </div>
      </section>

      <section className="contact-block">
        <div className="contact-heading">
          <span className="contact-index">02</span>
          <div>
            <h2>socials.</h2>
            <p>Where else to find me.</p>
          </div>
        </div>
        <div className="socials-grid">
          {SOCIAL_LINKS.map(({ name, handle, url, icon: Icon }) => {
            const external = url.startsWith("http")
            return (
              <a
                key={name}
                href={url}
                className="social-card"
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
              >
                <span className="social-card-icon">
                  <Icon size={18} />
                </span>
                <span className="social-card-text">
                  <strong>{name}</strong>
                  <span>{handle}</span>
                </span>
                <ArrowUpRight size={15} className="social-card-arrow" />
              </a>
            )
          })}
          <a
            href={USER.resumeUrl}
            className="social-card"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="social-card-icon">
              <FileText size={18} />
            </span>
            <span className="social-card-text">
              <strong>Résumé</strong>
              <span>Google Drive PDF</span>
            </span>
            <ArrowUpRight size={15} className="social-card-arrow" />
          </a>
        </div>
      </section>

      <section className="contact-block">
        <div className="contact-heading">
          <span className="contact-index">03</span>
          <div>
            <h2>availability.</h2>
            <p>Current status and timezone.</p>
          </div>
        </div>
        <div className="contact-card">
          <div className="availability-copy">
            <p className="availability-status">
              <span className="current-dot" aria-hidden="true" />
              Open to full-stack engineering roles &amp; freelance builds
            </p>
            <p className="availability-meta">
              <Clock size={14} aria-hidden="true" />
              {USER.location} · {localTime} IST
            </p>
          </div>
          <div className="contact-card-actions">
            <Button asChild size="sm">
              <a href={USER.calUrl} target="_blank" rel="noopener noreferrer">
                <CalendarDays size={15} /> Book an intro call
              </a>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a href={USER.resumeUrl} target="_blank" rel="noopener noreferrer">
                View résumé <ArrowUpRight />
              </a>
            </Button>
          </div>
        </div>
      </section>
    </section>
  )
}
