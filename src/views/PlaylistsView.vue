<script setup>
import PlaylistCard from '@/components/PlaylistCard.vue'
import { useModals } from '../composables/useModals'
import { usePlaylistsStore } from '../stores/playlistsStore'

const { playlists, loadPlaylists } = usePlaylistsStore()
const { openCreatePlaylist } = useModals()

loadPlaylists()
</script>

<template>
  <div class="page">
    <div class="head">
      <h1 class="page-title">My playlists</h1>
      <button type="button" class="btn btn-primary" @click="openCreatePlaylist()">
        Create playlist
      </button>
    </div>

    <p v-if="playlists.error" class="notice" role="alert">{{ playlists.error }}</p>
    <p v-else-if="!playlists.loaded" class="notice">Loading...</p>
    <p v-else-if="!playlists.items.length" class="notice">
      You have no playlists yet. Create one, then add songs from search.
    </p>

    <div class="card-grid section">
      <PlaylistCard v-for="playlist in playlists.items" :key="playlist.id" :playlist="playlist" />
    </div>
  </div>
</template>

<style scoped>
.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
</style>
