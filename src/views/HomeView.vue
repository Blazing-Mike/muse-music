<script setup>
import ArtistCard from '@/components/ArtistCard.vue'
import PlaylistCard from '@/components/PlaylistCard.vue'
import { ref, watch } from 'vue'
import SongCard from '../components/SongCard.vue'
import { useAuth } from '../composables/useAuth'
import { useSpotifyApi } from '../composables/useSpotifyApi'
import { usePlaylistsStore } from '../stores/playlistsStore'

const { getTopTracks, getTopArtists } = useSpotifyApi()
const { isAuthenticated, login } = useAuth()
const { playlists, loadPlaylists } = usePlaylistsStore()

const topTracks = ref([])
const topArtists = ref([])
const loading = ref(false)
const loadFailed = ref(false)

// Each section loads on its own, so one failing does not empty the others
const loadHome = async () => {
  loadFailed.value = false
  loading.value = true
  const results = await Promise.allSettled([
    getTopTracks().then((tracks) => (topTracks.value = tracks)),
    getTopArtists().then((artists) => (topArtists.value = artists)),
    loadPlaylists()
  ])
  loadFailed.value = results.some((result) => result.status === 'rejected') || !!playlists.error
  loading.value = false
}

watch(
  isAuthenticated,
  (loggedIn) => {
    if (loggedIn) loadHome()
  },
  { immediate: true }
)
</script>

<template>
  <div v-if="isAuthenticated" class="page">
    <h1 class="page-title">Home</h1>
    <p v-if="loadFailed" class="notice" role="alert">Some of your music could not be loaded.</p>
    <p v-else-if="loading && !topTracks.length" class="notice">Loading...</p>

    <section v-if="topTracks.length" class="section">
      <div class="section-head"><h2>Your top tracks</h2></div>
      <div class="card-grid">
        <SongCard v-for="track in topTracks" :key="track.id" :track="track" />
      </div>
    </section>

    <section v-if="playlists.items.length" class="section">
      <div class="section-head">
        <h2>My playlists</h2>
        <RouterLink to="/playlists" class="link">Show all</RouterLink>
      </div>
      <div class="card-grid">
        <PlaylistCard
          v-for="playlist in playlists.items.slice(0, 5)"
          :key="playlist.id"
          :playlist="playlist"
        />
      </div>
    </section>

    <section v-if="topArtists.length" class="section">
      <div class="section-head"><h2>Top artists</h2></div>
      <div class="card-grid">
        <ArtistCard v-for="artist in topArtists" :key="artist.id" :artist="artist" />
      </div>
    </section>
  </div>

  <div v-else class="page hero">
    <h1>Your Spotify, without the noise.</h1>
    <p>Play your playlists and liked songs, line up what comes next, and build new playlists.</p>
    <button type="button" class="btn btn-primary" @click="login">Log in with Spotify</button>
  </div>
</template>

<style scoped>
.hero {
  padding-top: clamp(3rem, 14vh, 9rem);
}

.hero h1 {
  max-width: 12ch;
  font-size: clamp(2.75rem, 9vw, 6rem);
  font-weight: 750;
  letter-spacing: -0.035em;
  line-height: 1;
}

.hero p {
  max-width: 42ch;
  margin: 1.5rem 0 2rem;
  font-size: 1.125rem;
  color: var(--text-muted);
}
</style>
