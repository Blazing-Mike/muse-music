<script setup>
import { usePlayerStore } from '../stores/playerStore'
import IconPlay from './icons/IconPlay2.vue'

const { playTrack } = usePlayerStore()

defineProps({
  track: {
    type: Object,
    required: true
  }
})
</script>

<template>
  <button
    type="button"
    class="song-card"
    :aria-label="`Play ${track.name} by ${track.artists?.[0]?.name}`"
    @click="playTrack(track)"
  >
    <span class="art">
      <img :src="track.album?.images?.[0]?.url" alt="" class="cover" />
      <span class="play"><IconPlay /></span>
    </span>
    <span class="name truncate">{{ track.name }}</span>
    <span class="muted truncate">{{ track.artists?.[0]?.name }}</span>
  </button>
</template>

<style scoped>
.song-card {
  display: grid;
  min-width: 0;
  text-align: left;
  border-radius: var(--radius);
}

.art {
  position: relative;
  margin-bottom: 0.625rem;
}

.play {
  position: absolute;
  right: 0.5rem;
  bottom: 0.5rem;
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 50%;
  color: var(--on-accent);
  background: var(--accent);
}

.name {
  font-weight: 600;
}

.muted {
  font-size: 0.875rem;
}
</style>
