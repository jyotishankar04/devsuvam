import { useEffect, useState } from "react"

export type SpotifyTrackItem = {
  id: string
  title: string
  artist: string
  album: string
  albumImageUrl: string
  songUrl: string
  durationMs: number
  playedAt?: string
}

export type SpotifyNowPlayingData = {
  configured: boolean
  isPlaying: boolean
  id?: string
  title?: string
  artist?: string
  album?: string
  albumImageUrl?: string
  songUrl?: string
  progressMs?: number
  durationMs?: number
  recent?: SpotifyTrackItem[]
}

async function fetchSpotify(): Promise<SpotifyNowPlayingData> {
  try {
    const response = await fetch("/api/spotify", { cache: "no-store" })
    if (!response.ok) return { configured: false, isPlaying: false }
    const contentType = response.headers.get("content-type") ?? ""
    if (!contentType.includes("application/json")) {
      return { configured: false, isPlaying: false }
    }
    return (await response.json()) as SpotifyNowPlayingData
  } catch {
    return { configured: false, isPlaying: false }
  }
}

export function useSpotify() {
  const [data, setData] = useState<SpotifyNowPlayingData | null>(null)

  useEffect(() => {
    let active = true
    const load = () => {
      if (document.hidden) return
      void fetchSpotify().then(result => {
        if (active) setData(result)
      })
    }
    load()
    const id = window.setInterval(load, 10_000)
    window.addEventListener("focus", load)
    document.addEventListener("visibilitychange", load)
    return () => {
      active = false
      window.clearInterval(id)
      window.removeEventListener("focus", load)
      document.removeEventListener("visibilitychange", load)
    }
  }, [])

  return { data }
}
