import { reactive, watch } from 'vue'
import { useSpotifyApi } from '../composables/useSpotifyApi'
import { useToast } from '../composables/useToast'
import { usePlayerStore } from './playerStore'

// Spotify's queue lags slightly behind the player
const SETTLE_MS = 600

const api = useSpotifyApi()
const { showToast } = useToast()
const { currentTrack } = usePlayerStore()

const initialState = () => ({ open: false, tracks: [], loading: false, error: '' })
const state = reactive(initialState())

let request = 0
let timer = null

const refreshQueue = async () => {
  const thisRequest = ++request
  state.loading = true
  state.error = ''
  try {
    const tracks = await api.getQueue()
    if (thisRequest === request) state.tracks = tracks
  } catch {
    if (thisRequest === request) state.error = 'The queue could not be loaded.'
  } finally {
    if (thisRequest === request) state.loading = false
  }
}

const refreshSoon = () => {
  if (!state.open) return
  clearTimeout(timer)
  timer = setTimeout(refreshQueue, SETTLE_MS)
}

watch(() => currentTrack.value?.uri, refreshSoon)

const toggleQueue = () => {
  state.open = !state.open
  if (state.open) refreshQueue()
}

const closeQueue = () => (state.open = false)

const addToQueue = async (track) => {
  try {
    await api.addToQueue(track.uri)
    showToast(`Added ${track.name} to the queue`)
    refreshSoon()
  } catch (error) {
    // Spotify only has a queue while something is active
    showToast(
      error.status === 404
        ? 'Play a song first, then add to the queue'
        : `${track.name} could not be added to the queue`
    )
  }
}

const resetQueue = () => {
  request++
  clearTimeout(timer)
  Object.assign(state, initialState())
}

export const useQueueStore = () => ({
  queue: state,
  toggleQueue,
  closeQueue,
  refreshQueue,
  addToQueue,
  resetQueue
})
