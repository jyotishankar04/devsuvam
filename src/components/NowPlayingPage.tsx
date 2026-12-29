import {
  ArrowLeft,
  ArrowUpRight,
  Disc3,
  Maximize2,
  Minimize2,
  Music2,
  Play,
} from "lucide-react"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Link } from "react-router"
import { CopyButton } from "@/components/motion/copy-button"
import { Button } from "@/components/ui/button"
import { useSpotify, type SpotifyTrackItem } from "@/hooks/use-spotify"

function formatDuration(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, "0")}`
}

function Visualizer({ active }: { active: boolean }) {
  const bars = [0.35, 0.7, 0.5, 0.9, 0.45, 0.8, 0.55, 0.65]
  return (
    <div className="flex h-5 items-end gap-1" aria-hidden="true">
      {bars.map((peak, idx) => (
        <motion.span
          key={idx}
          className="w-[3px] rounded-full bg-[#27d18a]"
          animate={
            active
              ? { height: ["20%", `${Math.round(peak * 100)}%`, "30%", `${Math.round(peak * 85)}%`, "20%"] }
              : { height: "20%" }
          }
          transition={
            active
              ? { duration: 1.1 + (idx % 3) * 0.18, repeat: Infinity, delay: idx * 0.08, ease: "easeInOut" }
              : { duration: 0.25 }
          }
        />
      ))}
    </div>
  )
}

export function NowPlayingPage() {
  const { data } = useSpotify()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [tickProgress, setTickProgress] = useState(0)
  const [aestheticOpen, setAestheticOpen] = useState(false)
  const [idle, setIdle] = useState(false)
  const [vinylPeek, setVinylPeek] = useState(true)
  const aestheticRef = useRef<HTMLDivElement>(null)

  const tiltXRaw = useMotionValue(0)
  const tiltYRaw = useMotionValue(0)
  const tiltX = useSpring(tiltXRaw, { stiffness: 240, damping: 24 })
  const tiltY = useSpring(tiltYRaw, { stiffness: 240, damping: 24 })
  const rotateX = useTransform(tiltY, [-0.5, 0.5], [10, -10])
  const rotateY = useTransform(tiltX, [-0.5, 0.5], [-10, 10])

  const activeId = selectedId ?? data?.id ?? ""

  useEffect(() => {
    setTickProgress(data?.progressMs ?? 0)
  }, [data?.progressMs, data?.id])

  useEffect(() => {
    if (!data?.isPlaying) return
    const id = window.setInterval(() => {
      setTickProgress(prev => Math.min(data.durationMs ?? prev, prev + 1000))
    }, 1000)
    return () => window.clearInterval(id)
  }, [data?.isPlaying, data?.durationMs])

  const allTracks: SpotifyTrackItem[] = useMemo(() => {
    const raw: SpotifyTrackItem[] = [
      ...(data?.id && data.title
        ? [
            {
              id: data.id,
              title: data.title,
              artist: data.artist ?? "",
              album: data.album ?? "",
              albumImageUrl: data.albumImageUrl ?? "",
              songUrl: data.songUrl ?? "",
              durationMs: data.durationMs ?? 0,
            },
          ]
        : []),
      ...(data?.recent ?? []),
    ]
    const seen = new Set<string>()
    return raw.filter(track => {
      if (!track.id || seen.has(track.id)) return false
      seen.add(track.id)
      return true
    })
  }, [data])

  const currentIndex = Math.max(0, allTracks.findIndex(t => t.id === activeId))
  const currentTrack = allTracks[currentIndex] ?? allTracks[0]
  const isLiveTrack = Boolean(data?.isPlaying && currentTrack?.id === data?.id)
  const progressPercent =
    isLiveTrack && currentTrack?.durationMs
      ? Math.min(100, (tickProgress / currentTrack.durationMs) * 100)
      : 0

  const enterAesthetic = useCallback(() => {
    setIdle(false)
    setAestheticOpen(true)
    const el = document.documentElement
    if (el.requestFullscreen && !document.fullscreenElement) {
      void el.requestFullscreen().catch(() => undefined)
    }
  }, [])

  const exitAesthetic = useCallback(() => {
    setIdle(false)
    setAestheticOpen(false)
    if (document.fullscreenElement && document.exitFullscreen) {
      void document.exitFullscreen().catch(() => undefined)
    }
  }, [])

  useEffect(() => {
    if (!aestheticOpen) return
    let idleTimer = window.setTimeout(() => setIdle(true), 4000)

    const resetIdle = () => {
      setIdle(false)
      window.clearTimeout(idleTimer)
      idleTimer = window.setTimeout(() => setIdle(true), 4000)
    }

    const onKey = (event: KeyboardEvent) => {
      resetIdle()
      if (event.key === "Escape") {
        exitAesthetic()
      } else if (event.key.toLowerCase() === "v") {
        setVinylPeek(prev => !prev)
      }
    }
    const onFsChange = () => {
      if (!document.fullscreenElement && aestheticOpen) {
        setAestheticOpen(false)
      }
    }
    window.addEventListener("keydown", onKey)
    window.addEventListener("pointermove", resetIdle, { passive: true })
    window.addEventListener("pointerdown", resetIdle, { passive: true })
    document.addEventListener("fullscreenchange", onFsChange)
    return () => {
      window.clearTimeout(idleTimer)
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("pointermove", resetIdle)
      window.removeEventListener("pointerdown", resetIdle)
      document.removeEventListener("fullscreenchange", onFsChange)
    }
  }, [aestheticOpen, exitAesthetic])

  return (
    <section className="catalog-page space-y-8" aria-labelledby="now-playing-title">
      <div>
        <Link to="/" className="back-link">
          <ArrowLeft size={15} /> home
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <header>
            <p className="catalog-eyebrow">Spotify</p>
            <h1 id="now-playing-title">now playing.</h1>
            <p>Live listening activity and playable preview.</p>
          </header>
          {currentTrack && (
            <Button type="button" size="sm" variant="outline" onClick={enterAesthetic}>
              <Maximize2 size={14} /> Aesthetic fullscreen
            </Button>
          )}
        </div>
      </div>

      {!data ? (
        <div className="rounded-2xl border border-[var(--rule)] bg-[var(--card)] p-6 text-sm text-[var(--quiet)]">
          Loading Spotify activity…
        </div>
      ) : !currentTrack ? (
        <div className="rounded-2xl border border-[var(--rule)] bg-[var(--card)] p-8 text-center">
          <Music2 size={24} className="mx-auto text-[var(--quiet)]" />
          <p className="mt-3 text-sm text-[var(--ink)]">Nothing playing right now</p>
          <p className="mt-1 text-xs text-[var(--quiet)]">
            Check back soon when a track is spinning on Spotify.
          </p>
        </div>
      ) : (
        <>
          {/* Featured active track */}
          <div className="flex flex-col gap-5 rounded-2xl border border-[var(--rule)] bg-[var(--card)] p-5 sm:flex-row sm:items-center">
            <img
              src={currentTrack.albumImageUrl}
              alt={currentTrack.album || currentTrack.title}
              className="size-28 shrink-0 rounded-xl border border-[var(--rule)] object-cover shadow-md sm:size-32"
            />
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--rule)] bg-[var(--surface)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--quiet)]">
                <Disc3
                  size={12}
                  className={isLiveTrack ? "animate-spin text-[var(--green)]" : "text-[var(--quiet)]"}
                />
                <span>{isLiveTrack ? "Listening live" : "Recently played"}</span>
              </div>
              <div>
                <h2 className="truncate text-xl font-semibold text-[var(--ink)]">
                  {currentTrack.title}
                </h2>
                <p className="truncate text-sm text-[var(--quiet)]">
                  {currentTrack.artist}
                  {currentTrack.album ? ` · ${currentTrack.album}` : ""}
                </p>
              </div>

              {isLiveTrack && currentTrack.durationMs > 0 && (
                <div className="space-y-1 pt-1">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--muted)]">
                    <div
                      className="h-full rounded-full bg-[var(--green)] transition-[width] duration-1000 ease-linear"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between font-mono text-[10px] text-[var(--quiet)] tabular-nums">
                    <span>{formatDuration(tickProgress)}</span>
                    <span>{formatDuration(currentTrack.durationMs)}</span>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button asChild size="sm">
                  <a href={currentTrack.songUrl} target="_blank" rel="noopener noreferrer">
                    Open in Spotify <ArrowUpRight size={14} />
                  </a>
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={enterAesthetic}>
                  <Maximize2 size={14} /> Fullscreen mode
                </Button>
              </div>
            </div>
          </div>

          {/* Interactive Spotify Embed Player */}
          {currentTrack.id && (
            <div className="overflow-hidden rounded-2xl border border-[var(--rule)] bg-[var(--card)]">
              <iframe
                key={currentTrack.id}
                title={`Spotify player for ${currentTrack.title}`}
                src={`https://open.spotify.com/embed/track/${currentTrack.id}?utm_source=generator&theme=0`}
                width="100%"
                height="152"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                className="block border-0"
              />
            </div>
          )}

          {/* Recently played queue */}
          {allTracks.length > 1 && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-[var(--ink)]">Recently played</h2>
              <div className="divide-y divide-dashed divide-[var(--rule)] rounded-2xl border border-[var(--rule)] bg-[var(--card)]">
                {allTracks.map((track, idx) => {
                  const selected = track.id === currentTrack.id
                  return (
                    <button
                      key={`${track.id}-${idx}`}
                      type="button"
                      onClick={() => setSelectedId(track.id)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--surface)]"
                    >
                      <img
                        src={track.albumImageUrl}
                        alt={track.album || track.title}
                        className="size-10 shrink-0 rounded-lg border border-[var(--rule)] object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className={
                            selected
                              ? "block truncate text-sm font-medium text-[var(--gold)]"
                              : "block truncate text-sm font-medium text-[var(--ink)]"
                          }
                        >
                          {track.title}
                        </span>
                        <span className="block truncate text-xs text-[var(--quiet)]">
                          {track.artist}
                        </span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--rule)] bg-[var(--surface)] px-2.5 py-1 text-xs text-[var(--quiet)]">
                        <Play size={11} /> {selected ? "Loaded" : "Play"}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* Full-screen aesthetic mode */}
      <AnimatePresence>
        {aestheticOpen && currentTrack && (
          <motion.div
            ref={aestheticRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Fullscreen aesthetic player for ${currentTrack.title}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className={
              idle
                ? "fixed inset-0 z-50 flex cursor-none flex-col justify-between overflow-hidden bg-[#09090b] p-5 text-white sm:p-10"
                : "fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#09090b] p-5 text-white sm:p-10"
            }
          >
            {/* Ambient blurred album glow */}
            {currentTrack.albumImageUrl && (
              <motion.img
                key={`bg-${currentTrack.id}`}
                src={currentTrack.albumImageUrl}
                alt=""
                aria-hidden="true"
                initial={{ opacity: 0, scale: 1.15 }}
                animate={{ opacity: 0.34, scale: 1.28 }}
                transition={{ duration: 0.9, ease: "easeOut" }}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover blur-3xl saturate-150"
              />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-black/35 to-black/85"
            />

            {/* Top bar (fades out in screensaver mode) */}
            <motion.div
              animate={idle ? { opacity: 0, y: -12 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className={
                idle
                  ? "pointer-events-none relative z-10 flex flex-wrap items-center justify-between gap-3"
                  : "relative z-10 flex flex-wrap items-center justify-between gap-3"
              }
            >
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[11px] text-white/85 backdrop-blur-md">
                  <Disc3
                    size={13}
                    className={isLiveTrack ? "animate-spin text-[#27d18a]" : "text-white/70"}
                  />
                  <span>{isLiveTrack ? "LISTENING LIVE" : "RECENTLY PLAYED"}</span>
                </div>
                <Visualizer active={isLiveTrack} />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIdle(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-white/85 backdrop-blur-md transition-colors hover:bg-white/20"
                  title="Enter screensaver mode"
                >
                  Screensaver
                </button>
                <CopyButton
                  value={currentTrack.songUrl}
                  label="Share"
                  copiedLabel="Copied"
                  showLabel
                  className="rounded-full border-white/15 bg-white/10 px-3 py-1.5 text-white/85 backdrop-blur-md hover:border-white/25 hover:bg-white/20 hover:text-white"
                />
                <button
                  type="button"
                  onClick={exitAesthetic}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20"
                  aria-label="Exit fullscreen mode"
                >
                  <Minimize2 size={13} /> Exit <kbd className="hidden font-mono text-[10px] text-white/60 sm:inline">Esc</kbd>
                </button>
              </div>
            </motion.div>

            {/* Centerpiece album art (scales up & floats in screensaver mode) */}
            <motion.div
              animate={
                idle
                  ? { scale: 1.09, y: [0, -7, 0] }
                  : { scale: 1, y: 0 }
              }
              transition={
                idle
                  ? {
                      scale: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
                      y: { duration: 7, repeat: Infinity, ease: "easeInOut" },
                    }
                  : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
              }
              className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center text-center"
            >
              <div
                style={{ perspective: 900 }}
                onPointerMove={event => {
                  const rect = event.currentTarget.getBoundingClientRect()
                  tiltXRaw.set((event.clientX - rect.left) / rect.width - 0.5)
                  tiltYRaw.set((event.clientY - rect.top) / rect.height - 0.5)
                }}
                onPointerLeave={() => {
                  tiltXRaw.set(0)
                  tiltYRaw.set(0)
                }}
                className="relative flex items-center justify-center"
              >
                {/* Peeking spinning vinyl disc */}
                <motion.div
                  aria-hidden="true"
                  animate={{
                    x: vinylPeek ? 58 : 0,
                    opacity: vinylPeek ? 1 : 0,
                    scale: vinylPeek ? 0.94 : 0.85,
                  }}
                  transition={{ type: "spring", stiffness: 260, damping: 24 }}
                  className="pointer-events-none absolute hidden size-52 items-center justify-center rounded-full border border-white/10 bg-[radial-gradient(circle_at_center,#18181b_18%,#09090b_20%,#18181b_45%,#09090b_65%,#27272a_100%)] shadow-2xl sm:flex sm:size-64"
                >
                  <div
                    className={
                      isLiveTrack
                        ? "grid size-20 animate-spin place-items-center rounded-full border border-white/20 bg-black/70"
                        : "grid size-20 place-items-center rounded-full border border-white/20 bg-black/70"
                    }
                    style={{ animationDuration: "6s" }}
                  >
                    <img
                      src={currentTrack.albumImageUrl}
                      alt=""
                      className="size-16 rounded-full object-cover opacity-85"
                    />
                  </div>
                </motion.div>

                <motion.button
                  type="button"
                  key={`art-${currentTrack.id}`}
                  onClick={() => setVinylPeek(prev => !prev)}
                  style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
                  initial={{ opacity: 0, scale: 0.94, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  title="Click to toggle vinyl disc (V)"
                  className="relative z-10 cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <img
                    src={currentTrack.albumImageUrl}
                    alt={currentTrack.album || currentTrack.title}
                    className="size-52 rounded-2xl border border-white/15 object-cover shadow-[0_32px_90px_rgba(0,0,0,0.65)] sm:size-68"
                  />
                </motion.button>
              </div>

              <div className="mt-6 w-full space-y-1.5">
                <h2 className="truncate text-2xl font-semibold tracking-tight text-white sm:text-4xl">
                  {currentTrack.title}
                </h2>
                <p className="truncate text-sm text-white/70 sm:text-base">
                  {currentTrack.artist}
                  {currentTrack.album ? ` · ${currentTrack.album}` : ""}
                </p>
              </div>

              {isLiveTrack && currentTrack.durationMs > 0 && (
                <div className="mt-5 w-full max-w-md space-y-1.5">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full bg-[#27d18a] transition-[width] duration-1000 ease-linear"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between font-mono text-[11px] text-white/60 tabular-nums">
                    <span>{formatDuration(tickProgress)}</span>
                    <span>{formatDuration(currentTrack.durationMs)}</span>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Bottom quick track thumbnail strip + Open in Spotify (fades out in screensaver mode) */}
            <motion.div
              animate={idle ? { opacity: 0, y: 12 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className={
                idle
                  ? "pointer-events-none relative z-10 flex flex-wrap items-center justify-between gap-3"
                  : "relative z-10 flex flex-wrap items-center justify-between gap-3"
              }
            >
              {allTracks.length > 1 ? (
                <div className="flex items-center gap-1.5" aria-label="Quick track switcher">
                  {allTracks.map((track, idx) => {
                    const active = track.id === currentTrack.id
                    return (
                      <button
                        key={`${track.id}-thumb-${idx}`}
                        type="button"
                        onClick={() => setSelectedId(track.id)}
                        title={`${track.title} — ${track.artist}`}
                        className={
                          active
                            ? "size-8 scale-105 overflow-hidden rounded-lg border-2 border-[#27d18a] opacity-100 transition-transform"
                            : "size-8 overflow-hidden rounded-lg border border-white/20 opacity-55 transition-all hover:scale-105 hover:opacity-100"
                        }
                      >
                        <img src={track.albumImageUrl} alt={track.title} className="size-full object-cover" />
                      </button>
                    )
                  })}
                </div>
              ) : (
                <span />
              )}

              <a
                href={currentTrack.songUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20"
              >
                Open in Spotify <ArrowUpRight size={13} />
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
