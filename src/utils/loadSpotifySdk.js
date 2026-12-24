const SDK_URL = 'https://sdk.scdn.co/spotify-player.js'

let sdkPromise = null

export const loadSpotifySdk = () => {
  sdkPromise ??= new Promise((resolve, reject) => {
    // The SDK calls this global once it has loaded
    window.onSpotifyWebPlaybackSDKReady = () => resolve(window.Spotify)

    const script = document.createElement('script')
    script.src = SDK_URL
    script.async = true
    script.onerror = () => {
      script.remove()
      sdkPromise = null // so the next attempt can retry
      reject(new Error('The Spotify player could not be downloaded'))
    }
    document.head.append(script)
  })
  return sdkPromise
}
