import { computed, ref } from 'vue'

const clientId = import.meta.env.VITE_API_SPOTIFY_CLIENT_ID
const redirectUri = import.meta.env.VITE_API_SPOTIFY_REDIRECT_URI

const TOKEN_URL = 'https://accounts.spotify.com/api/token'
const EXPIRY_MARGIN_MS = 60_000

const SCOPES = [
  'streaming',
  'user-read-private',
  'user-read-email',
  'playlist-read-private',
  'playlist-modify-public',
  'playlist-modify-private',
  'user-read-recently-played',
  'user-top-read',
  'user-follow-read',
  'user-library-modify',
  'user-library-read',
  'user-read-playback-state',
  'user-modify-playback-state',
  'user-read-currently-playing'
]

// Module-level so every component and the API client share one session.
const token = ref(localStorage.getItem('access_token'))
const authError = ref('')
const isAuthenticated = computed(() => !!token.value)

let refreshPromise = null

const saveSession = (data) => {
  localStorage.setItem('access_token', data.access_token)
  localStorage.setItem('expires_at', String(Date.now() + data.expires_in * 1000))
  // Spotify only sends a refresh token when it changes; otherwise the old one stays valid.
  if (data.refresh_token) {
    localStorage.setItem('refresh_token', data.refresh_token)
  }
  localStorage.setItem('scope', data.scope ?? '')
  token.value = data.access_token
}

const logout = () => {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  localStorage.removeItem('expires_at')
  localStorage.removeItem('scope')
  token.value = null
}

// Sessions from before full-song playback was added do not have this permission
const canStream = () => (localStorage.getItem('scope') ?? '').split(' ').includes('streaming')

const requestToken = async (params) => {
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: clientId, ...params })
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data.error_description || data.error || 'Failed to fetch token')
    error.code = data.error
    throw error
  }
  return data
}

const refreshSession = async () => {
  const refreshToken = localStorage.getItem('refresh_token')
  if (!refreshToken) {
    logout()
    throw new Error('Session expired, please log in again')
  }

  try {
    const data = await requestToken({ grant_type: 'refresh_token', refresh_token: refreshToken })
    // The user may have logged out while the request was in flight.
    if (localStorage.getItem('refresh_token') !== refreshToken) {
      throw new Error('Session changed while refreshing')
    }
    saveSession(data)
    return data.access_token
  } catch (error) {
    // Only a rejected token ends the session; network errors and rate limits can be retried.
    if (error.code === 'invalid_grant' && localStorage.getItem('refresh_token') === refreshToken) {
      logout()
    }
    throw error
  }
}

const getAccessToken = async ({ forceRefresh = false } = {}) => {
  if (!token.value) {
    throw new Error('Access token is missing')
  }
  const expiresAt = Number(localStorage.getItem('expires_at'))
  const isExpiring = expiresAt > 0 && Date.now() > expiresAt - EXPIRY_MARGIN_MS

  if (!forceRefresh && !isExpiring) {
    return token.value
  }
  // Refresh tokens can rotate, so simultaneous requests must share a single refresh.
  refreshPromise ??= refreshSession().finally(() => {
    refreshPromise = null
  })
  return refreshPromise
}

const generateRandomString = (length) => {
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  const values = crypto.getRandomValues(new Uint8Array(length))
  return values.reduce((acc, x) => acc + possible[x % possible.length], '')
}

const createCodeChallenge = async (verifier) => {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  return btoa(String.fromCharCode(...new Uint8Array(hash)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
}

const login = async () => {
  authError.value = ''
  if (!clientId || !redirectUri) {
    authError.value = 'Spotify is not configured. Copy .env.example to .env and fill it in.'
    return
  }
  // The code verifier lives in localStorage, which is not shared between origins.
  const redirectOrigin = new URL(redirectUri).origin
  if (redirectOrigin !== window.location.origin) {
    authError.value = `Open the app at ${redirectOrigin} to log in.`
    return
  }

  const codeVerifier = generateRandomString(64)
  const state = generateRandomString(16)
  localStorage.setItem('code_verifier', codeVerifier)
  localStorage.setItem('auth_state', state)

  const authUrl = new URL('https://accounts.spotify.com/authorize')
  authUrl.search = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    scope: SCOPES.join(' '),
    code_challenge_method: 'S256',
    code_challenge: await createCodeChallenge(codeVerifier),
    redirect_uri: redirectUri,
    state
  }).toString()
  window.location.href = authUrl.toString()
}

// Finishes the login after Spotify redirects back. Returns whether it succeeded.
const completeLogin = async ({ code, state, error }) => {
  authError.value = ''
  const codeVerifier = localStorage.getItem('code_verifier')
  const expectedState = localStorage.getItem('auth_state')
  localStorage.removeItem('code_verifier')
  localStorage.removeItem('auth_state')

  try {
    if (error) {
      throw new Error(error === 'access_denied' ? 'Spotify access was declined' : error)
    }
    if (!code || !codeVerifier || !expectedState || state !== expectedState) {
      throw new Error('This login link is no longer valid, please try again')
    }
    const data = await requestToken({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
      code_verifier: codeVerifier
    })
    saveSession(data)
    return true
  } catch (err) {
    console.error('Error logging in:', err)
    authError.value = `Login failed: ${err.message}`
    return false
  }
}

export const useAuth = () => ({
  token,
  isAuthenticated,
  authError,
  login,
  logout,
  completeLogin,
  canStream,
  getAccessToken
})
