import { reactive } from 'vue'
import { useSpotifyApi } from '../composables/useSpotifyApi'

const api = useSpotifyApi()

const initialState = () => ({ items: [], loaded: false, error: '', revisions: {} })

// The user's own playlists, shared by the sidebar, the pages and the add dialog
const state = reactive(initialState())

let session = 0
let loading = null

const loadPlaylists = () => {
  if (state.loaded) return Promise.resolve()
  if (loading) return loading
  const thisSession = session
  state.error = ''
  loading = api
    .getUserPlaylists()
    .then((playlists) => {
      if (thisSession !== session) return
      // Keep playlists created while this was loading
      const known = new Set(playlists.map((playlist) => playlist.id))
      state.items = [...state.items.filter((playlist) => !known.has(playlist.id)), ...playlists]
      state.loaded = true
    })
    .catch(() => {
      if (thisSession === session) state.error = 'Your playlists could not be loaded.'
    })
    .finally(() => {
      if (thisSession === session) loading = null
    })
  return loading
}

const createPlaylist = async (details) => {
  const thisSession = session
  const playlist = await api.createPlaylist(details)
  if (thisSession === session) state.items.unshift(playlist)
  return playlist
}

const addToPlaylist = async (playlistId, track) => {
  await api.addToPlaylist(playlistId, [track.uri])
  // Lets an open playlist page know its songs changed
  state.revisions[playlistId] = (state.revisions[playlistId] ?? 0) + 1
}

const resetPlaylists = () => {
  session++
  loading = null
  Object.assign(state, initialState())
}

export const usePlaylistsStore = () => ({
  playlists: state,
  loadPlaylists,
  createPlaylist,
  addToPlaylist,
  resetPlaylists
})
