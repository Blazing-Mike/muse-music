<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useModals } from '../composables/useModals'
import { useToast } from '../composables/useToast'
import { usePlaylistsStore } from '../stores/playlistsStore'
import BaseModal from './BaseModal.vue'

const { modals, closeModal } = useModals()
const { createPlaylist, addToPlaylist } = usePlaylistsStore()
const { showToast } = useToast()
const router = useRouter()

const track = modals.track
const name = ref('')
const description = ref('')
const isPublic = ref(false)
const saving = ref(false)
const error = ref('')

const submit = async () => {
  const trimmedName = name.value.trim()
  if (!trimmedName || saving.value) return
  saving.value = true
  error.value = ''

  let playlist
  try {
    playlist = await createPlaylist({
      name: trimmedName,
      description: description.value.trim(),
      isPublic: isPublic.value
    })
  } catch {
    error.value = 'The playlist could not be created, please try again.'
    saving.value = false
    return
  }

  // The playlist exists from here on, so a failure below must not invite creating it twice
  let message = `Created ${trimmedName}`
  if (track) {
    try {
      await addToPlaylist(playlist.id, track)
      message = `Added ${track.name} to ${trimmedName}`
    } catch {
      message = `Created ${trimmedName}, but ${track.name} could not be added`
    }
  }
  closeModal()
  showToast(message)
  if (!track) router.push({ name: 'playlist', params: { id: playlist.id } })
}
</script>

<template>
  <BaseModal title="Create a playlist" @close="closeModal">
    <form @submit.prevent="submit">
      <p v-if="track" class="muted">{{ track.name }} will be its first song.</p>
      <label>
        Name
        <input v-model="name" type="text" required maxlength="100" autofocus />
      </label>
      <label>
        Description (optional)
        <textarea v-model="description" rows="2" maxlength="300"></textarea>
      </label>
      <label class="check">
        <input v-model="isPublic" type="checkbox" />
        Show on my public profile
      </label>
      <p v-if="error" class="notice" role="alert">{{ error }}</p>
      <button type="submit" class="btn btn-primary" :disabled="saving || !name.trim()">
        {{ saving ? 'Creating...' : 'Create playlist' }}
      </button>
    </form>
  </BaseModal>
</template>

<style scoped>
form,
label {
  display: grid;
  gap: 0.375rem;
}

form {
  gap: 1rem;
}

input[type='text'],
textarea {
  width: 100%;
  padding: 0.625rem 0.75rem;
  background: var(--bg);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  resize: vertical;
}

.check {
  display: flex;
  align-items: center;
  gap: 0.625rem;
}

.check input {
  width: 1.125rem;
  height: 1.125rem;
  accent-color: var(--accent);
}

.notice {
  margin: 0;
}
</style>
