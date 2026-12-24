<script setup>
import { computed } from 'vue'
import { useModals } from '../composables/useModals'
import { usePlayerStore } from '../stores/playerStore'
import { useQueueStore } from '../stores/queueStore'
import { formatTime } from '../utils/formatTime'
import AppIcon from './icons/AppIcon.vue'
import LikeButton from './LikeButton.vue'

const props = defineProps({ track: { type: Object, required: true } })
defineEmits(['play'])

const { currentTrack } = usePlayerStore()
const { addToQueue } = useQueueStore()
const { openAddToPlaylist } = useModals()

const isCurrent = computed(() => !!props.track.id && currentTrack.value?.id === props.track.id)
const artists = computed(() => props.track.artists?.map((artist) => artist.name).join(', '))
// Files from the user's own computer cannot be saved or queued
const isOnSpotify = computed(() => props.track.uri?.startsWith('spotify:track:'))
</script>

<template>
  <li class="row" :class="{ current: isCurrent }">
    <button
      type="button"
      class="main"
      :aria-current="isCurrent || undefined"
      :aria-label="`Play ${track.name} by ${artists}`"
      @click="$emit('play')"
    >
      <img :src="track.album?.images?.at(-1)?.url" alt="" class="cover" loading="lazy" />
      <span class="text">
        <span class="name truncate">{{ track.name }}</span>
        <span class="muted truncate">{{ artists }}</span>
      </span>
    </button>
    <span class="album muted truncate">{{ track.album?.name }}</span>
    <span v-if="isOnSpotify" class="actions">
      <LikeButton :track="track" />
      <button
        type="button"
        class="icon-btn"
        :aria-label="`Add ${track.name} to the queue`"
        title="Add to queue"
        @click="addToQueue(track)"
      >
        <AppIcon name="queue" />
      </button>
      <button
        type="button"
        class="icon-btn"
        :aria-label="`Add ${track.name} to a playlist`"
        title="Add to playlist"
        @click="openAddToPlaylist(track)"
      >
        <AppIcon name="plus" />
      </button>
    </span>
    <span class="duration muted">{{ formatTime(track.duration_ms) }}</span>
  </li>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border-radius: var(--radius);
  transition: background-color 0.15s;
}

.row:hover {
  background: var(--surface);
}

.row.current {
  background: var(--accent-soft);
}

.current .name {
  color: var(--accent);
}

.main {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem;
  text-align: left;
  border-radius: var(--radius);
}

.cover {
  width: 3rem;
  height: 3rem;
  flex: none;
  border-radius: 0.25rem;
}

.text {
  min-width: 0;
  display: grid;
}

.name {
  font-weight: 600;
}

.text .muted,
.album,
.duration {
  font-size: 0.875rem;
}

.album {
  display: none;
  flex: 0 1 30%;
}

.actions {
  display: flex;
}

.actions .icon-btn {
  width: 2.5rem;
}

.duration {
  display: none;
  width: 3.5rem;
  padding-right: 0.75rem;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

@container page (min-width: 32rem) {
  .duration {
    display: block;
  }
}

@container page (min-width: 48rem) {
  .album {
    display: block;
  }
}
</style>
