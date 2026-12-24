<script setup>
import { ref } from 'vue'
import { useModals } from '../composables/useModals'
import { useToast } from '../composables/useToast'
import { usePlaylistsStore } from '../stores/playlistsStore'
import BaseModal from './BaseModal.vue'
import AppIcon from './icons/AppIcon.vue'

const { modals, openCreatePlaylist, closeModal } = useModals()
const { playlists, loadPlaylists, addToPlaylist } = usePlaylistsStore()
const { showToast } = useToast()

const track = modals.track
const saving = ref(false)
const error = ref('')

loadPlaylists()

const add = async (playlist) => {
  saving.value = true
  error.value = ''
  try {
    await addToPlaylist(playlist.id, track)
    closeModal()
    showToast(`Added ${track.name} to ${playlist.name}`)
  } catch {
    error.value = `${track.name} could not be added, please try again.`
    saving.value = false
  }
}
</script>

<template>
  <BaseModal title="Add to playlist" @close="closeModal">
    <p class="muted truncate">{{ track.name }}</p>
    <p v-if="error || playlists.error" class="notice" role="alert">
      {{ error || playlists.error }}
    </p>
    <ul>
      <li>
        <button type="button" class="option" :disabled="saving" @click="openCreatePlaylist(track)">
          <span class="thumb"><AppIcon name="plus" /></span>
          New playlist
        </button>
      </li>
      <li v-for="playlist in playlists.items" :key="playlist.id">
        <button type="button" class="option" :disabled="saving" @click="add(playlist)">
          <img
            v-if="playlist.images?.length"
            :src="playlist.images.at(-1).url"
            alt=""
            class="thumb"
          />
          <span v-else class="thumb"></span>
          <span class="truncate">{{ playlist.name }}</span>
        </button>
      </li>
    </ul>
  </BaseModal>
</template>

<style scoped>
ul {
  margin-top: 0.75rem;
}

.option {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem;
  text-align: left;
  border-radius: var(--radius);
}

.option:hover:not(:disabled) {
  background: var(--surface-raised);
}

.thumb {
  flex: none;
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  object-fit: cover;
  border-radius: 0.25rem;
  background: var(--surface-raised);
}
</style>
