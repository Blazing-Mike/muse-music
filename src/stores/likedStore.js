import { reactive } from 'vue'
import { useSpotifyApi } from '../composables/useSpotifyApi'
import { useToast } from '../composables/useToast'

const BATCH_SIZE = 40 // most URIs Spotify accepts at once

const api = useSpotifyApi()
const { showToast } = useToast()

const liked = reactive({}) // uri -> true/false, missing while unknown
const pending = new Set() // uris with a save or remove in progress
let wanted = new Set()
let timer = null
let session = 0

const isLiked = (uri) => liked[uri] === true

const markLiked = (uris) => uris.forEach((uri) => (liked[uri] = true))

const checkWanted = async () => {
  timer = null
  const thisSession = session
  const uris = [...wanted]
  wanted = new Set()

  for (let start = 0; start < uris.length; start += BATCH_SIZE) {
    const batch = uris.slice(start, start + BATCH_SIZE)
    try {
      const results = await api.checkSaved(batch)
      if (thisSession !== session) return
      batch.forEach((uri, index) => {
        // Do not overwrite something the user changed in the meantime
        if (!(uri in liked)) liked[uri] = results[index]
      })
    } catch {
      return // hearts stay empty and are checked again the next time the songs are shown
    }
  }
}

// Called by every song on screen; collects them so they are checked together
const wantLiked = (uri) => {
  if (uri in liked) return
  wanted.add(uri)
  timer ??= setTimeout(checkWanted, 50)
}

const toggleLiked = async (track) => {
  const { uri, name } = track
  if (pending.has(uri)) return
  const thisSession = session
  const wasLiked = isLiked(uri)
  pending.add(uri)
  liked[uri] = !wasLiked
  try {
    await (wasLiked ? api.removeSaved([uri]) : api.save([uri]))
    if (thisSession !== session) return
    showToast(wasLiked ? `Removed ${name} from Liked Songs` : `Added ${name} to Liked Songs`)
  } catch {
    if (thisSession !== session) return
    liked[uri] = wasLiked
    showToast(`${name} could not be ${wasLiked ? 'removed' : 'saved'}`)
  } finally {
    pending.delete(uri)
  }
}

const resetLiked = () => {
  session++
  clearTimeout(timer)
  timer = null
  wanted = new Set()
  Object.keys(liked).forEach((uri) => delete liked[uri])
}

export const useLikedStore = () => ({ isLiked, markLiked, wantLiked, toggleLiked, resetLiked })
