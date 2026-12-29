import { useSyncExternalStore } from "react"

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

const POLL_MS = 20_000
const MIN_REFETCH_GAP_MS = 5_000

let currentData: SpotifyNowPlayingData | null = null
let inFlight: Promise<void> | null = null
let lastFetchedAt = 0
let intervalId: number | null = null
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

async function fetchSpotify(force = false) {
  if (typeof document !== "undefined" && document.hidden) return
  if (!force && Date.now() - lastFetchedAt < MIN_REFETCH_GAP_MS) return
  if (inFlight) return inFlight

  inFlight = (async () => {
    try {
      const response = await fetch("/api/spotify", { cache: "no-store" })
      if (!response.ok) {
        currentData = { configured: false, isPlaying: false }
      } else {
        const contentType = response.headers.get("content-type") ?? ""
        currentData = contentType.includes("application/json")
          ? ((await response.json()) as SpotifyNowPlayingData)
          : { configured: false, isPlaying: false }
      }
      lastFetchedAt = Date.now()
      emit()
    } catch {
      if (!currentData) {
        currentData = { configured: false, isPlaying: false }
        emit()
      }
    } finally {
      inFlight = null
    }
  })()

  return inFlight
}

function onFocusOrVisible() {
  void fetchSpotify(false)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (listeners.size === 1 && typeof window !== "undefined") {
    void fetchSpotify(true)
    intervalId = window.setInterval(() => void fetchSpotify(true), POLL_MS)
    window.addEventListener("focus", onFocusOrVisible)
    document.addEventListener("visibilitychange", onFocusOrVisible)
  }

  return () => {
    listeners.delete(listener)
    if (listeners.size === 0 && typeof window !== "undefined") {
      if (intervalId !== null) {
        window.clearInterval(intervalId)
        intervalId = null
      }
      window.removeEventListener("focus", onFocusOrVisible)
      document.removeEventListener("visibilitychange", onFocusOrVisible)
    }
  }
}

function getSnapshot() {
  return currentData
}

export function useSpotify() {
  const data = useSyncExternalStore(subscribe, getSnapshot, () => null)
  return { data }
}
