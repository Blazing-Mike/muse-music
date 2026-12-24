import { fetchWebApi } from '../utils/fetchWebApi'

const urisParam = (uris) => `uris=${encodeURIComponent(uris.join(','))}`

export function useSpotifyApi() {
  const getTopTracks = async () => {
    const response = await fetchWebApi('v1/me/top/tracks?time_range=long_term&limit=5')
    return response.items
  }

  const getProfile = () => fetchWebApi('v1/me')

  // Only playlists the user owns, not the ones they follow
  const getUserPlaylists = async () => {
    const pageSize = 50
    const getAll = async () => {
      const playlists = []
      let page
      do {
        page = await fetchWebApi(`v1/me/playlists?limit=${pageSize}&offset=${playlists.length}`)
        playlists.push(...page.items)
      } while (page.next && page.items.length)
      return playlists
    }

    const [profile, playlists] = await Promise.all([getProfile(), getAll()])
    return playlists.filter((playlist) => playlist?.owner?.id === profile.id)
  }

  const getRecentlyPlayed = () => fetchWebApi('v1/me/player/recently-played')

  const getTopArtists = async () => {
    const response = await fetchWebApi('v1/me/top/artists?time_range=long_term&limit=6')
    return response.items
  }

  const search = async (query) => {
    const params = new URLSearchParams({ q: query, type: 'artist,playlist,track', limit: '6' })
    const response = await fetchWebApi(`v1/search?${params}`)
    // Spotify can return null entries, mostly for playlists
    const itemsOf = (result) => (result?.items ?? []).filter(Boolean)
    return {
      artists: itemsOf(response.artists),
      playlists: itemsOf(response.playlists).slice(0, 5),
      tracks: itemsOf(response.tracks).slice(0, 5)
    }
  }

  // Spotify is renaming `tracks` to `items` (and each entry's `track` to `item`), so accept both
  const getPlaylist = async (id) => {
    const playlist = await fetchWebApi(`v1/playlists/${id}`)
    const contents = playlist.items ?? playlist.tracks
    return {
      ...playlist,
      total: contents?.total ?? 0,
      entryCount: contents?.items?.length ?? 0,
      tracks: (contents?.items ?? [])
        // Keep each song's place in the full playlist, since other entries are left out below
        .map((entry, position) => ({ ...(entry?.item ?? entry?.track), position }))
        .filter((track) => track.type === 'track')
    }
  }

  const createPlaylist = ({ name, description = '', isPublic = false }) =>
    fetchWebApi('v1/me/playlists', 'POST', { name, description, public: isPublic })

  const addToPlaylist = (id, uris) => fetchWebApi(`v1/playlists/${id}/items`, 'POST', { uris })

  const getLikedSongs = async (offset = 0) => {
    const page = await fetchWebApi(`v1/me/tracks?limit=50&offset=${offset}`)
    return {
      total: page.total,
      hasMore: !!page.next,
      tracks: page.items.map((entry) => entry.track).filter(Boolean)
    }
  }

  const checkSaved = (uris) => fetchWebApi(`v1/me/library/contains?${urisParam(uris)}`)
  const save = (uris) => fetchWebApi(`v1/me/library?${urisParam(uris)}`, 'PUT')
  const removeSaved = (uris) => fetchWebApi(`v1/me/library?${urisParam(uris)}`, 'DELETE')

  const getQueue = async () => {
    const response = await fetchWebApi('v1/me/player/queue')
    return (response?.queue ?? []).filter(Boolean)
  }

  // Goes to whichever device is playing
  const addToQueue = (uri) =>
    fetchWebApi(`v1/me/player/queue?uri=${encodeURIComponent(uri)}`, 'POST')

  return {
    addToPlaylist,
    addToQueue,
    checkSaved,
    getLikedSongs,
    getQueue,
    removeSaved,
    save,
    createPlaylist,
    getPlaylist,
    getTopTracks,
    getProfile,
    getUserPlaylists,
    getRecentlyPlayed,
    getTopArtists,
    search
  }
}
