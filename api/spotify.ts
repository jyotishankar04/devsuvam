type ApiResponse = {
  setHeader: (name: string, value: string) => void
  status: (code: number) => { json: (body: unknown) => void }
}

type SpotifyArtist = { name: string }
type SpotifyImage = { url: string }
type SpotifyTrack = {
  id: string
  name: string
  duration_ms?: number
  artists: SpotifyArtist[]
  album: { name: string; images: SpotifyImage[] }
  external_urls: { spotify: string }
}

const TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token"
const NOW_PLAYING_ENDPOINT = "https://api.spotify.com/v1/me/player/currently-playing"
const RECENTLY_PLAYED_ENDPOINT = "https://api.spotify.com/v1/me/player/recently-played?limit=15"

async function getAccessToken(clientId: string, clientSecret: string, refreshToken: string) {
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64")
  const response = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  })
  if (!response.ok) return null
  const json = (await response.json()) as { access_token?: string }
  return json.access_token ?? null
}

function mapTrack(track: SpotifyTrack) {
  return {
    id: track.id,
    title: track.name,
    artist: track.artists.map(a => a.name).join(", "),
    album: track.album.name,
    albumImageUrl: track.album.images[0]?.url ?? "",
    songUrl: track.external_urls.spotify,
    durationMs: track.duration_ms ?? 0,
  }
}

export default async function handler(_req: unknown, res: ApiResponse) {
  res.setHeader("Cache-Control", "public, s-maxage=15, stale-while-revalidate=15")

  const clientId = process.env.SPOTIFY_CLIENT_ID
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN

  if (!clientId || !clientSecret || !refreshToken) {
    res.status(200).json({ configured: false, isPlaying: false, recent: [] })
    return
  }

  try {
    const accessToken = await getAccessToken(clientId, clientSecret, refreshToken)
    if (!accessToken) {
      res.status(200).json({ configured: true, isPlaying: false, recent: [] })
      return
    }

    const [nowRes, recentRes] = await Promise.all([
      fetch(NOW_PLAYING_ENDPOINT, { headers: { Authorization: `Bearer ${accessToken}` } }),
      fetch(RECENTLY_PLAYED_ENDPOINT, { headers: { Authorization: `Bearer ${accessToken}` } }),
    ])

    const recent: (ReturnType<typeof mapTrack> & { playedAt?: string })[] = []
    if (recentRes.ok) {
      const recentJson = (await recentRes.json()) as {
        items?: { track?: SpotifyTrack; played_at?: string }[]
      }
      const seen = new Set<string>()
      for (const item of recentJson.items ?? []) {
        if (!item.track?.id || seen.has(item.track.id)) continue
        seen.add(item.track.id)
        recent.push({
          ...mapTrack(item.track),
          playedAt: item.played_at,
        })
        if (recent.length >= 6) break
      }
    }

    if (nowRes.status === 200) {
      const song = (await nowRes.json()) as {
        is_playing?: boolean
        progress_ms?: number
        item?: SpotifyTrack | null
      }
      if (song.item) {
        res.status(200).json({
          configured: true,
          isPlaying: Boolean(song.is_playing),
          progressMs: song.progress_ms ?? 0,
          ...mapTrack(song.item),
          recent,
        })
        return
      }
    }

    if (recent.length > 0) {
      res.status(200).json({
        configured: true,
        isPlaying: false,
        progressMs: 0,
        ...recent[0],
        recent: recent.slice(1),
      })
      return
    }

    res.status(200).json({ configured: true, isPlaying: false, recent: [] })
  } catch {
    res.status(200).json({ configured: true, isPlaying: false, recent: [] })
  }
}
