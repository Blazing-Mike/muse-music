<script setup>
import { useModals } from '../composables/useModals'
import { usePlaylistsStore } from '../stores/playlistsStore'
import NavLinks from './NavLinks.vue'
import AppIcon from './icons/AppIcon.vue'

const { openCreatePlaylist } = useModals()
const { playlists } = usePlaylistsStore()
</script>

<template>
  <div class="sidebar">
    <RouterLink to="/" class="logo">Muse</RouterLink>
    <NavLinks class="links" />

    <button type="button" class="btn create" @click="openCreatePlaylist()">
      <AppIcon name="plus" /> Create playlist
    </button>

    <nav v-if="playlists.items.length" class="playlists" aria-label="My playlists">
      <RouterLink
        v-for="playlist in playlists.items"
        :key="playlist.id"
        :to="{ name: 'playlist', params: { id: playlist.id } }"
        class="truncate"
      >
        {{ playlist.name }}
      </RouterLink>
    </nav>
  </div>
</template>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 1.25rem 0.75rem 0;
  background: var(--surface);
}

.logo {
  padding: 0 0.75rem;
  font-family: var(--font-display);
  font-size: 1.75rem;
  font-weight: 750;
  letter-spacing: -0.03em;
  color: var(--accent);
}

.links {
  display: grid;
  gap: 0.125rem;
  margin: 1.25rem 0;
}

.links :deep(a) {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
}

.create {
  margin: 0 0.75rem;
}

.playlists {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  margin-top: 1rem;
  padding: 0.5rem 0 1rem;
  border-top: 1px solid var(--line);
}

.playlists a {
  display: block;
  padding: 0.375rem 0.75rem;
  color: var(--text-muted);
  border-radius: var(--radius);
}

.playlists a:hover,
.playlists .router-link-exact-active {
  color: var(--text);
}
</style>
