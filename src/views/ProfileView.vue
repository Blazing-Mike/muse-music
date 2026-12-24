<script setup>
import { onMounted, ref } from 'vue'
import { useSpotifyApi } from '../composables/useSpotifyApi'
import { usePlaylistsStore } from '../stores/playlistsStore'

const { getProfile } = useSpotifyApi()
const { playlists, loadPlaylists } = usePlaylistsStore()
const profile = ref(null)
const error = ref('')

const iframeURL =
  'https://open.spotify.com/embed/playlist/2cWJyJQ079pXm40JoOGie3?utm_source=generator&theme=0'

onMounted(async () => {
  loadPlaylists()
  try {
    profile.value = await getProfile()
  } catch {
    error.value = 'Your profile could not be loaded.'
  }
})
</script>

<template>
  <div class="page">
    <p v-if="error" class="notice" role="alert">{{ error }}</p>
    <div v-if="profile" class="profile">
      <img v-if="profile.images?.length" :src="profile.images[0].url" alt="" class="cover avatar" />
      <div class="details">
        <h1 class="page-title">{{ profile.display_name }}</h1>
        <p class="stats muted">
          <span v-if="playlists.loaded">Playlists: {{ playlists.items.length }}</span>
          <span v-if="profile.followers">Followers: {{ profile.followers.total }}</span>
          <a
            v-if="profile.external_urls?.spotify"
            :href="profile.external_urls.spotify"
            class="link"
            target="_blank"
            rel="noopener"
            >Open in Spotify</a
          >
        </p>
      </div>
    </div>

    <iframe
      class="section"
      title="Spotify Embed: Recommendation Playlist"
      :src="iframeURL"
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      loading="lazy"
    />
  </div>
</template>

<style scoped>
.profile {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.5rem;
}

.avatar {
  width: clamp(6rem, 25cqi, 10rem);
  border-radius: 50%;
}

.details {
  min-width: 0;
}

.stats {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.25rem;
  margin-top: 0.5rem;
}

iframe {
  width: 100%;
  height: 22.5rem;
  border: 0;
  border-radius: 0.75rem;
}
</style>
