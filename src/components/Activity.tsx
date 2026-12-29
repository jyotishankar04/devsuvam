import type { Day } from "@/hooks/use-contributions"
import { useLayoutEffect, useRef } from "react"
import { ArrowUpRight, CalendarDays } from "lucide-react"
import { OutlineDownloadIcon } from "@/components/icons/outline/download"
import { OutlineMessagesIcon } from "@/components/icons/outline/messages"
import { ButtonLink } from "@/components/motion/button-link"
import { USER } from "@/data"

export function Calendar({ days, showTotal = true }: { days: Day[]; showTotal?: boolean }) {
  const scroller = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const element = scroller.current
    if (element) element.scrollLeft = element.scrollWidth
  }, [])
  const firstDay = new Date(days[0].date + "T00:00:00").getDay()
  const weeks = Math.ceil((days.length + firstDay) / 7)
  const total = days.reduce((sum, day) => sum + day.count, 0)
  const months = days.filter(day => day.date.endsWith("-01"))

  return (
    <>
      {showTotal && <p className="activity-count">{total.toLocaleString("en-US")} contributions in the past year</p>}
      <div ref={scroller} className="calendar-scroll" tabIndex={0} role="region" aria-label="GitHub contribution calendar">
        <div className="calendar">
          <div className="months">
            {months.map(day => (
              <span key={day.date} style={{ left: `${(days.indexOf(day) + firstDay) / (weeks * 7) * 100}%` }}>
                {new Date(day.date + "T00:00:00").toLocaleString("en-US", { month: "short" })}
              </span>
            ))}
          </div>
          <div className="weekdays" aria-hidden="true"><span>Mon</span><span>Wed</span><span>Fri</span></div>
          <div className="days" style={{ gridTemplateColumns: `repeat(${weeks}, 1fr)` }}>
            {days.map((day, index) => (
              <span
                key={day.date}
                className="day"
                data-level={day.level}
                style={index === 0 ? { gridRowStart: firstDay + 1 } : undefined}
                title={`${day.date} · ${day.count} contributions`}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="legend" aria-hidden="true">
        Less {[0, 1, 2, 3, 4].map(level => <span key={level} className="day" data-level={level} />)} More
      </div>
    </>
  )
}

export function Activity({ days }: { days: Day[] | null }) {
  return (
    <div className="activity">
      <div className="activity-panel">
        <a href={USER.githubUrl} target="_blank" rel="noopener noreferrer" className="github-link">
          GitHub activity <ArrowUpRight size={14} />
        </a>
        {days?.length ? <Calendar days={days} /> : (
          <p className="activity-message" role="status">
            {days ? "Activity unavailable. View contributions on GitHub." : "Loading activity…"}
          </p>
        )}
      </div>
      <div className="activity-actions">
        <p>Open to full-stack roles and collaborations.</p>
        <div className="flex flex-wrap gap-2">
          <ButtonLink className="resume-action" size="sm" href={USER.calUrl} target="_blank" rel="noopener noreferrer">
            <CalendarDays size={16} /> Book an intro call
          </ButtonLink>
          <ButtonLink className="email-action" size="sm" variant="outline" href={`mailto:${USER.email}`}>
            <OutlineMessagesIcon size={16} /> Send an email
          </ButtonLink>
          <ButtonLink className="email-action" size="sm" variant="outline" href={USER.resumeUrl} target="_blank" rel="noopener noreferrer">
            <OutlineDownloadIcon size={16} /> View résumé
          </ButtonLink>
        </div>
      </div>
    </div>
  )
}
