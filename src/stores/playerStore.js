// src/stores/playerStore.js
import { computed, reactive } from 'vue'
import { useAuth } from '../composables/useAuth'
import { fetchWebApi } from '../utils/fetchWebApi'
import { loadSpotifySdk } from '../utils/loadSpotifySdk'

const { getAccessToken, canStream } = useAuth()

const DEVICE_TIMEOUT_MS = 10_000
const MAX_URIS = 50

const initialState = () => ({
  isPlaying: false,
  currentTrack: null,
  hasNext: false,
  hasPrev: false,
  currentTime: 0, // ms
  duration: 0, // ms
  error: ''
})

export const playerState = reactive(initialState())

let player = null
let device = null // resolves to this tab's Spotify device id
let isActiveDevice = false
let ticker = null
let playRequest = 0

const createDevice = () => {
  const deferred = {}
  deferred.promise = new Promise((resolve, reject) => Object.assign(deferred, { resolve, reject }))
  deferred.promise.catch(() => {}) // failures are reported when playback is attempted
  return deferred
}

const fail = (message) => {
  playerState.error = message
  device?.reject(new Error(message))
}

// The SDK only reports changes, so the position is counted locally in between
const trackPosition = (position) => {
  clearInterval(ticker)
  playerState.currentTime = position
  if (!playerState.isPlaying) return
  const startedAt = Date.now() - position
  ticker = setInterval(() => {
    playerState.currentTime = Math.min(Date.now() - startedAt, playerState.duration)
  }, 500)
}

const handleStateChange = (state) => {
  isActiveDevice = !!state
  // No state means playback stopped here or moved to another device
  if (!state) {
    playerState.isPlaying = false
    clearInterval(ticker)
    return
  }
  const { current_track, next_tracks, previous_tracks } = state.track_window
  playerState.currentTrack = current_track
  playerState.isPlaying = !state.paused
  playerState.duration = state.duration ?? current_track?.duration_ms ?? 0
  playerState.hasNext = next_tracks.length > 0 && !state.disallows?.skipping_next
  playerState.hasPrev = previous_tracks.length > 0 && !state.disallows?.skipping_prev
  if (playerState.isPlaying) playerState.error = ''
  trackPosition(state.position)
}

const connectPlayer = async () => {
  if (player || device) return
  const thisDevice = (device = createDevice())

  if (!canStream()) {
    fail('Log out and log in again to allow Muse to play music')
    return
  }

  try {
    const Spotify = await loadSpotifySdk()
    if (device !== thisDevice) return // logged out while loading

    const thisPlayer = new Spotify.Player({
      name: 'Muse',
      getOAuthToken: (callback) => {
        getAccessToken()
          .then(callback)
          .catch(() => {})
      }
    })
    player = thisPlayer

    const on = (event, handler) =>
      thisPlayer.addListener(event, (payload) => {
        if (player === thisPlayer) handler(payload)
      })

    on('ready', ({ device_id }) => {
      device.resolve(device_id)
    })
    on('not_ready', () => {
      device = createDevice()
      handleStateChange(null)
    })
    on('player_state_changed', handleStateChange)
    on('autoplay_failed', () => (playerState.error = 'Press play to start'))
    on('initialization_error', () => fail('This browser cannot play Spotify music'))
    on('authentication_error', () => fail('Log out and log in again to play music'))
    on('account_error', () => fail('Playing music needs Spotify Premium'))
    on('playback_error', () => (playerState.error = 'This track could not be played'))

    if (!(await thisPlayer.connect()) && player === thisPlayer && !playerState.error) {
      fail('The Spotify player could not connect')
    }
  } catch (error) {
    if (device !== thisDevice) return
    fail(error.message)
    device = null // lets the next play try again
  }
}

const disconnectPlayer = () => {
  playRequest++
  player?.disconnect()
  player = null
  device = null
  isActiveDevice = false
  clearInterval(ticker)
  Object.assign(playerState, initialState())
}

const getDeviceId = () => {
  let timer
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new Error('The Spotify player is not responding')),
      DEVICE_TIMEOUT_MS
    )
  })
  return Promise.race([device.promise, timeout]).finally(() => clearTimeout(timer))
}

// Browsers only allow sound after a click, so this must run before anything is awaited
const unlockAudio = () => player?.activateElement().catch(() => {})

const startPlayback = async (body) => {
  unlockAudio()
  const request = ++playRequest
  playerState.error = ''
  try {
    connectPlayer()
    const deviceId = await getDeviceId()
    if (request !== playRequest) return
    const play = () => fetchWebApi(`v1/me/player/play?device_id=${deviceId}`, 'PUT', body)
    try {
      await play()
    } catch (error) {
      // Spotify can take a moment to recognise a device that has just connected
      if (error.status !== 404) throw error
      await new Promise((resolve) => setTimeout(resolve, 1000))
      if (request === playRequest) await play()
    }
  } catch (error) {
    if (request !== playRequest) return
    playerState.error =
      error.status === 403
        ? 'Spotify did not allow this to play. Playing music needs Spotify Premium.'
        : error.status
          ? 'This could not be played, please try again'
          : error.message
  }
}

const playTrack = (track) => startPlayback({ uris: [track.uri] })

// For lists that are not a Spotify playlist: plays from the chosen song onwards
const playTracks = (tracks, index = 0) =>
  startPlayback({ uris: tracks.slice(index, index + MAX_URIS).map((track) => track.uri) })

// Playing the playlist itself lets Spotify handle next, previous and moving on to the next song
const playPlaylist = (playlist, position = 0) =>
  startPlayback({ context_uri: playlist.uri, offset: { position } })

const runCommand = async (command) => {
  unlockAudio()
  try {
    await player?.[command]()
  } catch {
    playerState.error = 'The Spotify player did not respond, please try again'
  }
}

// If another device took over, asking Spotify to play here brings the music back
const resumeTrack = () => (isActiveDevice ? runCommand('resume') : startPlayback(null))
const pauseTrack = () => runCommand('pause')
const playNextTrack = () => runCommand('nextTrack')
const playPrevTrack = () => runCommand('previousTrack')

export const usePlayerStore = () => ({
  isPlaying: computed(() => playerState.isPlaying),
  currentTrack: computed(() => playerState.currentTrack),
  currentTime: computed(() => playerState.currentTime),
  duration: computed(() => playerState.duration),
  progress: computed(() =>
    playerState.duration ? (playerState.currentTime / playerState.duration) * 100 : 0
  ),
  error: computed(() => playerState.error),
  hasNext: computed(() => playerState.hasNext),
  hasPrev: computed(() => playerState.hasPrev),
  connectPlayer,
  disconnectPlayer,
  playTrack,
  playTracks,
  playPlaylist,
  playNextTrack,
  playPrevTrack,
  resumeTrack,
  pauseTrack
})
