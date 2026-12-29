import { Music2, Play, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { type CSSProperties, useEffect, useRef, useState } from "react"
import { Link, useLocation } from "react-router"
import { useSpotify } from "@/hooks/use-spotify"
import { cn } from "@/lib/utils"

function EqualizerBars() {
  return (
    <span className="inline-flex h-3 items-end gap-[2px]" aria-hidden="true">
      {[0, 0.2, 0.4].map((delay, idx) => (
        <motion.span
          key={idx}
          className="w-[2px] rounded-full bg-[var(--green)]"
          animate={{ height: ["30%", "100%", "45%", "90%", "30%"] }}
          transition={{ duration: 1.1, repeat: Infinity, delay, ease: "easeInOut" }}
        />
      ))}
    </span>
  )
}

function MarqueeText({ text, className }: { text: string; className?: string }) {
  const wrapRef = useRef<HTMLSpanElement>(null)
  const textRef = useRef<HTMLSpanElement>(null)
  const [overflow, setOverflow] = useState(0)

  useEffect(() => {
    const wrap = wrapRef.current
    const inner = textRef.current
    if (!wrap || !inner) return

    const measure = () => {
      const diff = inner.scrollWidth - wrap.clientWidth
      setOverflow(diff > 2 ? diff : 0)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(wrap)
    observer.observe(inner)
    return () => observer.disconnect()
  }, [text])

  const duration = Math.max(4, overflow * 0.06)

  return (
    <span ref={wrapRef} className={cn("block overflow-hidden whitespace-nowrap", className)}>
      <span
        ref={textRef}
        className={cn("inline-block whitespace-nowrap", overflow > 0 && "spotify-marquee")}
        style={
          overflow > 0
            ? ({
                "--marquee-offset": `-${overflow}px`,
                "--marquee-duration": `${duration}s`,
              } as CSSProperties)
            : undefined
        }
      >
        {text}
      </span>
    </span>
  )
}

export function SpotifyNowPlaying({ className }: { className?: string }) {
  const { data } = useSpotify()
  if (!data?.configured || !data.title || !data.songUrl) return null

  const trackKey = `${data.title}-${data.artist ?? ""}-${data.isPlaying ? "1" : "0"}`

  return (
    <Link
      to="/now-playing"
      className={cn(
        "group flex w-full shrink-0 items-center gap-2.5 overflow-hidden py-1 text-left",
        className,
      )}
      aria-label={`${data.isPlaying ? "Now playing" : "Last played"} on Spotify: ${data.title} by ${data.artist} — open player`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={trackKey}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="flex min-w-0 flex-1 items-center gap-2.5"
        >
          {data.albumImageUrl ? (
            <img
              src={data.albumImageUrl}
              alt={data.album ?? data.title}
              className="size-9 shrink-0 rounded-lg border border-[var(--rule)] object-cover"
            />
          ) : (
            <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-[var(--rule)] bg-[var(--muted)] text-[var(--green)]">
              <Music2 size={15} />
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 text-[10px] font-mono text-[var(--quiet)]">
              {data.isPlaying ? <EqualizerBars /> : <Music2 size={10} className="text-[var(--quiet)]" />}
              <span>{data.isPlaying ? "Listening on Spotify" : "Last played"}</span>
            </span>
            <MarqueeText
              text={data.title}
              className="text-xs font-medium text-[var(--ink)] group-hover:text-[var(--gold)]"
            />
            {data.artist && (
              <MarqueeText text={data.artist} className="text-[11px] text-[var(--quiet)]" />
            )}
          </span>
        </motion.span>
      </AnimatePresence>
    </Link>
  )
}

export function MobileSpotifyDock() {
  const { pathname } = useLocation()
  const { data } = useSpotify()
  const [expanded, setExpanded] = useState(false)

  if (pathname.startsWith("/now-playing")) return null
  if (!data?.configured || !data.title || !data.songUrl) return null

  const showPill = data.isPlaying || expanded

  return (
    <div className="mobile-spotify-dock">
      <AnimatePresence mode="wait" initial={false}>
        {showPill ? (
          <motion.div
            key="pill"
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="flex max-w-[calc(100vw-2rem)] items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/95 p-1.5 pr-3 shadow-2xl backdrop-blur-md"
          >
            <Link
              to="/now-playing"
              className="flex min-w-0 flex-1 items-center gap-2.5"
              aria-label={`Open Spotify player for ${data.title}`}
            >
              {data.albumImageUrl ? (
                <img
                  src={data.albumImageUrl}
                  alt={data.album ?? data.title}
                  className={
                    data.isPlaying
                      ? "size-9 shrink-0 animate-spin rounded-full border border-[var(--rule)] object-cover"
                      : "size-9 shrink-0 rounded-full border border-[var(--rule)] object-cover"
                  }
                  style={data.isPlaying ? { animationDuration: "8s" } : undefined}
                />
              ) : (
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--muted)] text-[var(--green)]">
                  <Music2 size={15} />
                </span>
              )}
              <span className="min-w-0 max-w-[190px]">
                <span className="flex items-center gap-1.5 text-[10px] font-mono text-[var(--quiet)]">
                  {data.isPlaying ? <EqualizerBars /> : <Play size={9} className="text-[var(--quiet)]" />}
                  <span>{data.isPlaying ? "Playing" : "Last played"}</span>
                </span>
                <MarqueeText text={data.title} className="text-xs font-medium text-[var(--ink)]" />
              </span>
            </Link>
            {!data.isPlaying && (
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Collapse Spotify player"
                className="grid size-6 shrink-0 place-items-center rounded-full text-[var(--quiet)] hover:bg-[var(--muted)] hover:text-[var(--ink)]"
              >
                <X size={13} />
              </button>
            )}
          </motion.div>
        ) : (
          <motion.button
            key="orb"
            type="button"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setExpanded(true)}
            aria-label="Show last played Spotify track"
            className="grid size-11 place-items-center rounded-full border border-[var(--border)] bg-[var(--surface)]/95 text-[var(--ink)] shadow-xl backdrop-blur-md"
          >
            <Play size={16} className="translate-x-[1px] text-[var(--green)]" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
