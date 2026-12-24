import { useAuth } from '../composables/useAuth'

const { getAccessToken, logout } = useAuth()

const send = (endpoint, method, body, accessToken) =>
  fetch(`https://api.spotify.com/${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: body ? JSON.stringify(body) : undefined
  })

export const fetchWebApi = async (endpoint, method = 'GET', body = null) => {
  try {
    let response = await send(endpoint, method, body, await getAccessToken())

    if (response.status === 401) {
      response = await send(endpoint, method, body, await getAccessToken({ forceRefresh: true }))
      if (response.status === 401) {
        logout()
      }
    }

    // Player commands reply with an empty or non-JSON body, and some errors are not JSON.
    const text = await response.text()
    if (!response.ok) {
      let message = response.statusText
      try {
        message = JSON.parse(text).error.message
      } catch {
        // keep the status text
      }
      const error = new Error(`Error: ${response.status} - ${message}`)
      error.status = response.status
      throw error
    }
    const isJson = response.headers.get('Content-Type')?.includes('json')
    return text && isJson ? JSON.parse(text) : null
  } catch (error) {
    console.error('Failed to fetch data from Spotify API:', error)
    throw error
  }
}
