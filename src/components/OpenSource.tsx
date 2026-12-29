import { useId } from "react"
import { Link } from "react-router"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"
import { ArrowUpRight, Folder, GitCommit, Star, Users } from "lucide-react"
import { OutlineGithubIcon } from "@/components/icons/outline/github"
import { OutlineGitBranchIcon } from "@/components/icons/outline/git-branch"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { USER, PROJECTS } from "@/data"
import type { Day } from "@/hooks/use-contributions"
import { useStats, actions } from "@/hooks/use-stats"

export function Trend({
  days,
  daily = false,
}: {
  days: Pick<Day, "date" | "count">[]
  daily?: boolean
}) {
  const uid = useId().replace(/:/g, "")
  const step = daily ? 1 : 7
  const points: { date: string; label: string; count: number }[] = []

  for (let i = 0; i < days.length; i += step) {
    const slice = days.slice(i, i + step)
    const count = slice.reduce((sum, day) => sum + day.count, 0)
    const anchor = slice[0]
    points.push({
      date: anchor.date,
      label: new Date(anchor.date + "T00:00:00").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
      }),
      count,
    })
  }

  const config = {
    count: {
      label: daily ? "Downloads" : "Contributions",
      color: "var(--gold)",
    },
  } satisfies ChartConfig

  const hatchId = `evil-hatch-${uid}`
  const gradId = `evil-grad-${uid}`

  return (
    <div
      className="trend"
      role="img"
      aria-label={daily ? "Daily downloads" : "Weekly contributions"}
    >
      <ChartContainer config={config} className="h-[138px] w-full">
        <AreaChart
          accessibilityLayer
          data={points}
          margin={{ left: 4, right: 4, top: 8, bottom: 0 }}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--gold)" stopOpacity={0.35} />
              <stop offset="95%" stopColor="var(--gold)" stopOpacity={0.02} />
            </linearGradient>
            <pattern
              id={hatchId}
              x="0"
              y="0"
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="6"
                stroke="var(--gold)"
                strokeOpacity={0.18}
                strokeWidth="1.5"
              />
            </pattern>
          </defs>
          <CartesianGrid
            vertical={false}
            stroke="var(--border)"
            strokeDasharray="3 3"
          />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={28}
            fontSize={11}
          />
          <ChartTooltip
            cursor={{
              stroke: "var(--gold)",
              strokeWidth: 1,
              strokeDasharray: "3 3",
            }}
            content={<ChartTooltipContent />}
          />
          <Area
            dataKey="count"
            type="monotone"
            fill={`url(#${gradId})`}
            stroke="var(--gold)"
            strokeWidth={1.8}
            activeDot={{
              r: 4,
              fill: "var(--gold)",
              stroke: "var(--background)",
              strokeWidth: 2,
            }}
            isAnimationActive
            animationDuration={550}
          />
          <Area
            dataKey="count"
            type="monotone"
            fill={`url(#${hatchId})`}
            stroke="none"
            tooltipType="none"
            isAnimationActive={false}
          />
        </AreaChart>
      </ChartContainer>
    </div>
  )
}

export function OpenSource({ days }: { days: Day[] | null }) {
  const { profile, stars, events } = useStats()
  const metrics = [
    { name: "Followers", value: profile?.followers, icon: Users },
    { name: "Stars earned", value: stars, icon: Star },
    { name: "Public repos", value: profile?.public_repos, icon: Folder },
    { name: "Projects", value: PROJECTS.length, icon: OutlineGitBranchIcon },
  ]
  return (
    <section id="stats">
      <div className="section-title">
        <OutlineGithubIcon />
        <h2>open source.</h2>
        <Link to="/stats">
          Stats <ArrowUpRight size={14} />
        </Link>
      </div>
      <div className="metrics">
        <div className="metric trend-card">
          <h3>
            <GitCommit /> Contributions, past year
          </h3>
          <strong>
            {days?.length
              ? days
                  .reduce((sum, day) => sum + day.count, 0)
                  .toLocaleString("en-US")
              : "—"}
          </strong>
          {days?.length ? (
            <Trend days={days} />
          ) : (
            <p>{days ? "Activity unavailable" : "Loading activity…"}</p>
          )}
        </div>
        {metrics.map(({ name, value, icon: Icon }) => (
          <div className="metric" key={name}>
            <h3>
              <Icon /> {name}
            </h3>
            <strong>{value?.toLocaleString("en-US") ?? "—"}</strong>
          </div>
        ))}
      </div>
      <div className="metric recent">
        <h3>
          <OutlineGithubIcon /> Recent GitHub activity
        </h3>
        {events.length ? (
          events.map(event => (
            <a
              key={event.type + event.repo.name}
              href={`https://github.com/${event.repo.name}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <OutlineGitBranchIcon size={16} /> {actions[event.type]}{" "}
              <span>{event.repo.name}</span>
              <time dateTime={event.created_at}>
                {new Date(event.created_at).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                })}
              </time>
            </a>
          ))
        ) : (
          <a href={USER.githubUrl} target="_blank" rel="noopener noreferrer">
            View activity on GitHub <ArrowUpRight size={14} />
          </a>
        )}
      </div>
    </section>
  )
}
