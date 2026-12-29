import { useEffect, useState } from "react"
import { USER } from "@/data"

type Profile = { followers: number; public_repos: number }
type Repo = { name: string; html_url: string; forks_count: number; fork: boolean; stargazers_count: number }
type Event = { type: string; created_at: string; repo: { name: string } }

const api = `https://api.github.com/users/${USER.username}`
export const actions: Record<string, string> = {
  PushEvent: "Pushed to",
  CreateEvent: "Created in",
  PullRequestEvent: "Pull request in",
  IssuesEvent: "Issue in",
  ReleaseEvent: "Released",
}

async function get<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(api + path, { signal })
  if (!response.ok) throw new Error("GitHub unavailable")
  return response.json()
}

export function useStats(includeEvents = true) {
  const [profile, setProfile] = useState<Profile>()
  const [repos, setRepos] = useState<Repo[]>()
  const [events, setEvents] = useState<Event[]>([])
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    get<Profile>("", signal).then(setProfile).catch(() => setProfile(undefined))
    if (includeEvents) get<Event[]>("/events/public?per_page=30", signal).then(data => {
      const seen = new Set<string>()
      setEvents(data.filter(event => {
        const key = event.type + event.repo.name
        if (!actions[event.type] || seen.has(key)) return false
        seen.add(key)
        return true
      }).slice(0, 4))
    }).catch(() => setEvents([]))

    async function getRepositories() {
      const owned: Repo[] = []
      for (let page = 1; ; page++) {
        const repos = await get<Repo[]>(`/repos?per_page=100&page=${page}`, signal)
        owned.push(...repos.filter(repo => !repo.fork))
        if (repos.length < 100) return owned.sort((a, b) => b.stargazers_count - a.stargazers_count)
      }
    }
    getRepositories().then(setRepos).catch(() => setRepos(undefined))
    return () => controller.abort()
  }, [includeEvents])
  const stars = repos?.reduce((total, repo) => total + repo.stargazers_count, 0)
  const forks = repos?.reduce((total, repo) => total + repo.forks_count, 0)
  return { profile, stars, forks, events, repos }
}
