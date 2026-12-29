import { ArrowLeft, ArrowUpRight, Disc3, Music2, Play } from "lucide-react"
import { useEffect, useState } from "react"
import { Link } from "react-router"
import { Button } from "@/components/ui/button"
import { useSpotify, type SpotifyTrackItem } from "@/hooks/use-spotify"

function formatDuration(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, "0")}`
}

export function NowPlayingPage() {
  const { data } = useSpotify()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [tickProgress, setTickProgress] = useState(0)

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

  const allTracks: SpotifyTrackItem[] = [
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

  const currentTrack = allTracks.find(t => t.id === activeId) ?? allTracks[0]
  const isLiveTrack = Boolean(data?.isPlaying && currentTrack?.id === data?.id)
  const progressPercent =
    isLiveTrack && currentTrack?.durationMs
      ? Math.min(100, (tickProgress / currentTrack.durationMs) * 100)
      : 0

  return (
    <section className="catalog-page space-y-8" aria-labelledby="now-playing-title">
      <div>
        <Link to="/" className="back-link">
          <ArrowLeft size={15} /> home
        </Link>
        <header>
          <p className="catalog-eyebrow">Spotify</p>
          <h1 id="now-playing-title">now playing.</h1>
          <p>Live listening activity and playable preview.</p>
        </header>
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
    </section>
  )
}
