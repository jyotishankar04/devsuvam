import { useEffect, useState } from "react"
import { USER } from "@/data"

export type Day = { date: string; count: number; level: number }

export function useContributions(period: "last" | "all" = "last") {
  const [days, setDays] = useState<Day[] | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    fetch(`https://github-contributions-api.jogruber.de/v4/${USER.username}?y=${period}`, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error("Activity unavailable")
        return response.json()
      })
      .then(({ contributions }) => setDays(Array.isArray(contributions) ? contributions.sort((a: Day, b: Day) => a.date.localeCompare(b.date)) : []))
      .catch(() => {
        if (!controller.signal.aborted) setDays([])
      })
    return () => controller.abort()
  }, [period])

  return days
}
