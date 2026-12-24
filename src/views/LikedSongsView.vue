<script setup>
import TrackRow from '@/components/TrackRow.vue'
import { computed, onMounted, ref } from 'vue'
import { useSpotifyApi } from '../composables/useSpotifyApi'
import { useLikedStore } from '../stores/likedStore'
import { usePlayerStore } from '../stores/playerStore'

const { getLikedSongs } = useSpotifyApi()
const { isLiked, markLiked } = useLikedStore()
const { playTracks } = usePlayerStore()

const tracks = ref([])
const total = ref(0)
const hasMore = ref(false)
const loading = ref(false)
const error = ref('')

// Songs unliked here stay listed so they can be liked again, but Spotify no longer counts them
const removedCount = computed(() => tracks.value.filter((track) => !isLiked(track.uri)).length)

const loadMore = async () => {
  if (loading.value) return
  loading.value = true
  error.value = ''
  try {
    const page = await getLikedSongs(tracks.value.length - removedCount.value)
    const known = new Set(tracks.value.map((track) => track.uri))
    const added = page.tracks.filter((track) => !known.has(track.uri))
    markLiked(added.map((track) => track.uri))
    tracks.value.push(...added)
    total.value = page.total + removedCount.value
    hasMore.value = page.hasMore && added.length > 0
  } catch {
    error.value = 'Your liked songs could not be loaded.'
  } finally {
    loading.value = false
  }
}

onMounted(loadMore)
</script>

<template>
  <div class="page">
    <h1 class="page-title">Liked Songs</h1>
    <p v-if="tracks.length" class="muted">{{ total - removedCount }} songs</p>
    <button
      v-if="tracks.length"
      type="button"
      class="btn btn-primary play-all"
      @click="playTracks(tracks)"
    >
      Play
    </button>

    <ul class="tracks">
      <TrackRow
        v-for="(track, index) in tracks"
        :key="track.uri"
        :track="track"
        @play="playTracks(tracks, index)"
      />
    </ul>

    <p v-if="error" class="notice" role="alert">{{ error }}</p>
    <p v-else-if="loading" class="notice">Loading...</p>
    <p v-else-if="!tracks.length" class="notice">
      Songs you like will appear here. Use the heart next to any song.
    </p>
    <button v-if="!loading && (hasMore || error)" type="button" class="btn more" @click="loadMore">
      {{ error ? 'Try again' : 'Load more' }}
    </button>
  </div>
</template>

<style scoped>
.play-all,
.more,
.tracks {
  margin-top: 1.25rem;
}
</style>
