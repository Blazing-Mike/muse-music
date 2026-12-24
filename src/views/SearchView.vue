<script setup>
import ArtistCard from '@/components/ArtistCard.vue'
import IconSearch from '@/components/icons/IconSearch.vue'
import PlaylistCard from '@/components/PlaylistCard.vue'
import TrackRow from '@/components/TrackRow.vue'
import { computed, ref, watch } from 'vue'
import { useSpotifyApi } from '../composables/useSpotifyApi'
import { usePlayerStore } from '../stores/playerStore'

const { search } = useSpotifyApi()
const { playTrack } = usePlayerStore()

const emptyResults = () => ({ artists: [], playlists: [], tracks: [] })

const query = ref('')
const results = ref(emptyResults())
const loading = ref(false)
const error = ref('')
const hasResults = computed(() => Object.values(results.value).some((items) => items.length))

watch(query, (newQuery, _, onCleanup) => {
  const term = newQuery.trim()
  let isStale = false
  error.value = ''

  if (!term) {
    results.value = emptyResults()
    loading.value = false
    return
  }

  loading.value = true
  // Wait for a pause in typing, and ignore replies to older queries
  const timer = setTimeout(async () => {
    try {
      const found = await search(term)
      if (!isStale) results.value = found
    } catch {
      if (!isStale) {
        results.value = emptyResults()
        error.value = 'Search failed, please try again.'
      }
    } finally {
      if (!isStale) loading.value = false
    }
  }, 300)

  onCleanup(() => {
    isStale = true
    clearTimeout(timer)
  })
})
</script>

<template>
  <div class="page">
    <h1 class="page-title">Search</h1>
    <div class="search-box">
      <IconSearch class="icon-search" aria-hidden="true" />
      <input
        v-model="query"
        type="search"
        aria-label="Search for artists, playlists, or songs"
        placeholder="Artists, playlists, or songs"
      />
    </div>

    <p v-if="error" class="notice" role="alert">{{ error }}</p>
    <p v-else-if="loading && !hasResults" class="notice">Searching...</p>
    <p v-else-if="!loading && query.trim() && !hasResults" class="notice">
      Nothing found for "{{ query.trim() }}".
    </p>

    <section v-if="results.tracks.length" class="section">
      <div class="section-head"><h2>Songs</h2></div>
      <ul>
        <TrackRow
          v-for="track in results.tracks"
          :key="track.id"
          :track="track"
          @play="playTrack(track)"
        />
      </ul>
    </section>

    <section v-if="results.artists.length" class="section">
      <div class="section-head"><h2>Artists</h2></div>
      <div class="card-grid">
        <ArtistCard v-for="artist in results.artists" :key="artist.id" :artist="artist" />
      </div>
    </section>

    <section v-if="results.playlists.length" class="section">
      <div class="section-head"><h2>Playlists</h2></div>
      <div class="card-grid">
        <PlaylistCard
          v-for="playlist in results.playlists"
          :key="playlist.id"
          :playlist="playlist"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.search-box {
  position: relative;
  max-width: 34rem;
  margin-top: 1.25rem;
}

.icon-search {
  position: absolute;
  top: 50%;
  left: 1rem;
  transform: translateY(-50%);
  width: 1.25rem;
  height: 1.25rem;
  color: var(--text-muted);
}

input {
  width: 100%;
  min-height: 3rem;
  padding: 0 1rem 0 3rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 99px;
}
</style>
