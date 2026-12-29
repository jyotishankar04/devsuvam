import { useEffect, useState } from "react"
import { ArrowUpRight, Package, Star } from "lucide-react"
import { useSearchParams } from "react-router"
import { Calendar } from "@/components/Activity"
import { Trend } from "@/components/OpenSource"
import { OutlineGithubIcon } from "@/components/icons/outline/github"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PROJECTS, USER } from "@/data"
import { useContributions, type Day } from "@/hooks/use-contributions"
import { useStats } from "@/hooks/use-stats"

function summarize(days: Day[]) {
  let longest = 0
  let current = 0
  let streak = 0
  let active = 0
  let total = 0
  let best: Day | undefined
  for (const day of days) {
    total += day.count
    if (!day.count) {
      streak = 0
      continue
    }
    active++
    streak++
    longest = Math.max(longest, streak)
    if (!best || day.count > best.count) best = day
  }
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) current++
    else if (i < days.length - 1) break
  }
  return { total, longest, current, active, best }
}

function Contributions() {
  const history = useContributions("all")
  const [params, setParams] = useSearchParams()
  const years = [...new Set(history?.map(day => day.date.slice(0, 4)))].reverse()
  const year = years.find(value => value === params.get("year")) ?? years[0]
  const weekly = params.get("view") === "weeks"
  const days = history?.filter(day => day.date.startsWith(year)) ?? []
  const summary = summarize(days)

  function change(key: string, value: string) {
    const next = new URLSearchParams(params)
    next.set(key, value)
    setParams(next)
  }

  return (
    <div className="metric contribution-card">
      <div className="stats-heading">
        <div>
          <h3>Contributions</h3>
          <strong>
            {history?.length ? summary.total.toLocaleString("en-US") : "—"}{" "}
            <small>{year && `in ${year}`}</small>
          </strong>
        </div>
        {year && (
          <div className="stats-controls">
            <div role="tablist" aria-label="Calendar view">
              <button
                role="tab"
                aria-selected={!weekly}
                aria-pressed={!weekly}
                onClick={() => change("view", "days")}
              >
                Days
              </button>
              <button
                role="tab"
                aria-selected={weekly}
                aria-pressed={weekly}
                onClick={() => change("view", "weeks")}
              >
                Weeks
              </button>
            </div>
            <Select value={year} onValueChange={value => change("year", value)}>
              <SelectTrigger size="sm" aria-label="Contribution year">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years.map(value => (
                  <SelectItem key={value} value={value}>
                    {value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
      {days.length > 0 ? (
        <>
          <dl className="stats-summary stats-summary-4">
            <div>
              <dt>Longest streak</dt>
              <dd>{summary.longest} days</dd>
            </div>
            <div>
              <dt>Current streak</dt>
              <dd>{summary.current} days</dd>
            </div>
            <div>
              <dt>Active days</dt>
              <dd>
                {summary.active} / {days.length}
              </dd>
            </div>
            <div>
              <dt>Best day</dt>
              <dd>
                {summary.best
                  ? `${summary.best.count} · ${new Date(
                      summary.best.date + "T00:00:00",
                    ).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}`
                  : "—"}
              </dd>
            </div>
          </dl>
          {weekly ? (
            <Trend days={days} />
          ) : (
            <Calendar days={days} showTotal={false} />
          )}
        </>
      ) : (
        <p className="activity-message" role="status">
          {history
            ? "Contribution history unavailable."
            : "Loading contribution history…"}
        </p>
      )}
    </div>
  )
}

function GitHubStats() {
  const { profile, stars, forks, repos } = useStats(false)
  const metrics = [
    ["Followers", profile?.followers],
    ["Stars earned", stars],
    ["Public repos", profile?.public_repos],
    ["Forks", forks],
  ] as const
  const top = repos?.filter(repo => repo.stargazers_count > 0).slice(0, 6)
  const [selectedRepo, setSelectedRepo] = useState<string>("")
  const featuredRepo =
    top?.find(repo => repo.name === selectedRepo) ?? top?.[0]

  return (
    <>
      <section className="stats-section">
        <div className="section-title">
          <OutlineGithubIcon />
          <h2>github.</h2>
          <p>A year of contributions and repository activity</p>
          <a href={USER.githubUrl} target="_blank" rel="noopener noreferrer">
            Profile <ArrowUpRight size={14} />
          </a>
        </div>
        <Contributions />
        <dl className="stats-totals metric">
          {metrics.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value?.toLocaleString("en-US") ?? "—"}</dd>
            </div>
          ))}
        </dl>
        {top?.length ? (
          <div className="metric recent">
            <h3>
              <Star /> Most starred repositories
            </h3>
            {top.map(repo => (
              <a
                key={repo.name}
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{repo.name}</span>
                <span className="ml-auto flex items-center gap-1.5">
                  <Star size={14} /> {repo.stargazers_count}
                </span>
              </a>
            ))}
          </div>
        ) : (
          !repos && (
            <p className="mt-4 text-muted-foreground">
              Repository totals may be unavailable while GitHub data loads.
            </p>
          )
        )}
      </section>

      {top && top.length > 0 && featuredRepo && (
        <section className="stats-section">
          <div className="section-title">
            <Star />
            <h2>stars.</h2>
            <p>Starred repositories I maintain</p>
            <div className="ml-auto flex items-center gap-3">
              <Select
                value={featuredRepo.name}
                onValueChange={setSelectedRepo}
              >
                <SelectTrigger size="sm" aria-label="Select repository">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {top.map(repo => (
                    <SelectItem key={repo.name} value={repo.name}>
                      {repo.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <a
                href={featuredRepo.html_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
          <dl className="stats-totals metric stats-repo-grid">
            <div>
              <dt>Repository</dt>
              <dd className="text-lg!">{featuredRepo.name}</dd>
            </div>
            <div>
              <dt>Stars</dt>
              <dd>{featuredRepo.stargazers_count.toLocaleString("en-US")}</dd>
            </div>
            <div>
              <dt>Forks</dt>
              <dd>{featuredRepo.forks_count.toLocaleString("en-US")}</dd>
            </div>
          </dl>
        </section>
      )}
    </>
  )
}

type Download = { day: string; downloads: number }

function rangePath(days: 30 | 90) {
  if (days === 30) return "last-month"
  const end = new Date()
  const start = new Date(end)
  start.setDate(end.getDate() - 89)
  const fmt = (d: Date) => d.toISOString().slice(0, 10)
  return `${fmt(start)}:${fmt(end)}`
}

function PackageStats({
  name,
  url,
  range,
}: {
  name: string
  url?: string
  range: 30 | 90
}) {
  const [series, setSeries] = useState<Download[] | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    setSeries(null)
    fetch(
      `https://api.npmjs.org/downloads/range/${rangePath(range)}/${encodeURIComponent(name)}`,
      { signal: controller.signal },
    )
      .then(response => {
        if (!response.ok) throw new Error("Downloads unavailable")
        return response.json()
      })
      .then(result =>
        setSeries(Array.isArray(result.downloads) ? result.downloads : []),
      )
      .catch(() => {
        if (!controller.signal.aborted) setSeries([])
      })
    return () => controller.abort()
  }, [name, range])

  const total = series?.reduce((sum, item) => sum + item.downloads, 0) ?? 0
  const last7 =
    series?.slice(-7).reduce((sum, item) => sum + item.downloads, 0) ?? 0
  const prev7 =
    series?.slice(-14, -7).reduce((sum, item) => sum + item.downloads, 0) ?? 0
  const delta = prev7 > 0 ? Math.round(((last7 - prev7) / prev7) * 100) : null

  return (
    <div className="metric">
      <div className="flex items-center justify-between gap-2">
        <h3>
          <a
            className="flex items-center gap-2"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {name} <ArrowUpRight size={14} />
          </a>
        </h3>
        {delta !== null && series && series.length > 0 && (
          <span className="package-delta">
            {delta >= 0 ? `+${delta}%` : `${delta}%`} 7d
          </span>
        )}
      </div>
      {series?.length ? (
        <>
          <strong>{total.toLocaleString("en-US")}</strong>
          <Trend
            daily
            days={series.map(item => ({
              date: item.day,
              count: item.downloads,
            }))}
          />
        </>
      ) : (
        <p className="activity-message" role="status">
          {series ? "Downloads unavailable." : "Loading downloads…"}
        </p>
      )}
    </div>
  )
}

export function StatsPage() {
  const [range, setRange] = useState<30 | 90>(30)
  const npmProjects = PROJECTS.filter(project => Boolean(project.npmName))

  return (
    <div className="catalog-page stats-page">
      <header>
        <p className="catalog-eyebrow">open source · npm / GitHub</p>
        <h1>stats.</h1>
        <p>
          Downloads and stars for the packages and repos I maintain, pulled live
          from the registries.
        </p>
      </header>
      <GitHubStats />
      <section className="stats-section">
        <div className="section-title">
          <Package />
          <h2>npm.</h2>
          <p>Downloads across published packages</p>
          <div className="stats-controls ml-auto">
            <div role="group" aria-label="Range">
              <button
                aria-pressed={range === 30}
                onClick={() => setRange(30)}
              >
                30d
              </button>
              <button
                aria-pressed={range === 90}
                onClick={() => setRange(90)}
              >
                90d
              </button>
            </div>
          </div>
        </div>
        <div className="package-stats">
          {npmProjects.map(project => (
            <PackageStats
              key={project.slug}
              name={project.npmName!}
              url={project.packageUrl}
              range={range}
            />
          ))}
        </div>
      </section>
    </div>
  )
}
