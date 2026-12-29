type ApiResponse = {
  setHeader: (name: string, value: string) => void
  status: (code: number) => { json: (body: unknown) => void }
}

type SpotifyArtist = { name: string }
type SpotifyImage = { url: string }
type SpotifyTrack = {
  name: string
  artists: SpotifyArtist[]
  album: { name: string; images: SpotifyImage[] }
  external_urls: { spotify: string }
}

const TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token"
const NOW_PLAYING_ENDPOINT = "https://api.spotify.com/v1/me/player/currently-playing"
const RECENTLY_PLAYED_ENDPOINT = "https://api.spotify.com/v1/me/player/recently-played?limit=1"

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

function formatTrack(track: SpotifyTrack, isPlaying: boolean) {
  return {
    configured: true,
    isPlaying,
    title: track.name,
    artist: track.artists.map(a => a.name).join(", "),
    album: track.album.name,
    albumImageUrl: track.album.images[2]?.url ?? track.album.images[0]?.url ?? "",
    songUrl: track.external_urls.spotify,
  }
}

export default async function handler(_req: unknown, res: ApiResponse) {
  res.setHeader("Cache-Control", "public, s-maxage=5, stale-while-revalidate=5")

  const clientId = process.env.SPOTIFY_CLIENT_ID
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN

  if (!clientId || !clientSecret || !refreshToken) {
    res.status(200).json({ configured: false, isPlaying: false })
    return
  }

  try {
    const accessToken = await getAccessToken(clientId, clientSecret, refreshToken)
    if (!accessToken) {
      res.status(200).json({ configured: true, isPlaying: false })
      return
    }

    const nowRes = await fetch(NOW_PLAYING_ENDPOINT, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (nowRes.status === 200) {
      const song = (await nowRes.json()) as { is_playing?: boolean; item?: SpotifyTrack | null }
      if (song.item) {
        res.status(200).json(formatTrack(song.item, Boolean(song.is_playing)))
        return
      }
    }

    const recentRes = await fetch(RECENTLY_PLAYED_ENDPOINT, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    if (recentRes.ok) {
      const recent = (await recentRes.json()) as { items?: { track?: SpotifyTrack }[] }
      const track = recent.items?.[0]?.track
      if (track) {
        res.status(200).json(formatTrack(track, false))
        return
      }
    }

    res.status(200).json({ configured: true, isPlaying: false })
  } catch {
    res.status(200).json({ configured: true, isPlaying: false })
  }
}
