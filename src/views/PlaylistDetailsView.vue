<script setup>
import TrackRow from '@/components/TrackRow.vue'
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useSpotifyApi } from '../composables/useSpotifyApi'
import { usePlayerStore } from '../stores/playerStore'
import { usePlaylistsStore } from '../stores/playlistsStore'

const route = useRoute()
const playlist = ref(null)
const loading = ref(false)
const error = ref(null)
const { getPlaylist } = useSpotifyApi()
const { playPlaylist } = usePlayerStore()
const { playlists } = usePlaylistsStore()

watch(
  // The revision changes when a song is added to this playlist
  [() => route.params.id, () => playlists.revisions[route.params.id]],
  async ([id], [previousId], onCleanup) => {
    // The param disappears when navigating away from this page
    if (!id) return
    let isStale = false
    onCleanup(() => (isStale = true))

    error.value = null
    if (id !== previousId) playlist.value = null
    loading.value = true
    try {
      const loaded = await getPlaylist(id)
      if (!isStale) playlist.value = loaded
    } catch {
      if (!isStale) error.value = 'This playlist could not be loaded.'
    } finally {
      if (!isStale) loading.value = false
    }
  },
  { immediate: true }
)
</script>

<template>
  <div class="page">
    <div v-if="playlist" class="playlist-info">
      <img v-if="playlist.images?.length" :src="playlist.images[0].url" alt="" class="cover" />
      <div v-else class="cover"></div>
      <div class="details">
        <h1 class="page-title">{{ playlist.name }}</h1>
        <p class="muted">By {{ playlist.owner?.display_name }}, {{ playlist.total }} songs</p>
        <button
          type="button"
          class="btn btn-primary"
          :disabled="playlist.items && !playlist.total"
          @click="playPlaylist(playlist)"
        >
          Play
        </button>
      </div>
    </div>

    <p v-if="error" class="notice" role="alert">{{ error }}</p>
    <p v-else-if="loading && !playlist" class="notice">Loading...</p>
    <p v-else-if="playlist && !playlist.tracks.length" class="notice">
      {{
        playlist.total
          ? 'This playlist has no songs that can be shown here.'
          : 'No songs to show. Add some from search. Spotify only shares the songs in your own playlists.'
      }}
    </p>

    <ul v-if="playlist?.tracks.length" class="tracks">
      <TrackRow
        v-for="track in playlist.tracks"
        :key="track.position"
        :track="track"
        @play="playPlaylist(playlist, track.position)"
      />
    </ul>
    <p v-if="playlist?.tracks.length && playlist.total > playlist.entryCount" class="notice">
      Showing the first {{ playlist.entryCount }} of {{ playlist.total }}. Play continues through
      the whole playlist.
    </p>
  </div>
</template>

<style scoped>
.playlist-info {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: 1.5rem;
}

.cover {
  width: clamp(8rem, 30cqi, 13rem);
}

.details {
  flex: 1 1 14rem;
  min-width: 0;
}

.page-title {
  overflow-wrap: anywhere;
}

.btn {
  margin-top: 1rem;
}

.tracks {
  margin-top: 1.5rem;
}
</style>
