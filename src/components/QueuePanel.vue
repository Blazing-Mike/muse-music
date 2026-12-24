<script setup>
import { usePlayerStore } from '../stores/playerStore'
import { useQueueStore } from '../stores/queueStore'
import AppIcon from './icons/AppIcon.vue'

const { queue, toggleQueue } = useQueueStore()
const { currentTrack } = usePlayerStore()

const artistsOf = (item) => item.artists?.map((artist) => artist.name).join(', ') ?? item.show?.name
const coverOf = (item) => (item.album?.images ?? item.images)?.at(-1)?.url
</script>

<template>
  <aside class="queue" aria-label="Queue">
    <header>
      <h2>Queue</h2>
      <button type="button" class="icon-btn" aria-label="Close queue" @click="toggleQueue">
        <AppIcon name="close" />
      </button>
    </header>

    <template v-if="currentTrack">
      <h3>Playing now</h3>
      <div class="item">
        <img :src="coverOf(currentTrack)" alt="" class="cover" />
        <span class="text">
          <span class="name playing truncate">{{ currentTrack.name }}</span>
          <span class="muted truncate">{{ artistsOf(currentTrack) }}</span>
        </span>
      </div>
    </template>

    <h3>Next up</h3>
    <p v-if="queue.error" class="notice" role="alert">{{ queue.error }}</p>
    <p v-else-if="queue.loading && !queue.tracks.length" class="notice">Loading...</p>
    <p v-else-if="!queue.tracks.length" class="notice">
      Nothing is queued. Play something, then use the queue button next to any song.
    </p>
    <ol v-else>
      <li v-for="(item, index) in queue.tracks" :key="index" class="item">
        <img :src="coverOf(item)" alt="" class="cover" loading="lazy" />
        <span class="text">
          <span class="name truncate">{{ item.name }}</span>
          <span class="muted truncate">{{ artistsOf(item) }}</span>
        </span>
      </li>
    </ol>
  </aside>
</template>

<style scoped>
.queue {
  overflow-y: auto;
  padding: 1rem;
  background: var(--surface);
}

header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

h2 {
  font-size: 1.375rem;
}

h3 {
  margin: 1.25rem 0 0.5rem;
  font-size: 1rem;
  color: var(--text-muted);
}

ol {
  list-style: none;
  padding: 0;
}

.item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.375rem 0;
}

.cover {
  flex: none;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 0.25rem;
}

.text {
  min-width: 0;
  display: grid;
}

.name {
  font-weight: 600;
}

.playing {
  color: var(--accent);
}

.text .muted {
  font-size: 0.875rem;
}

.notice {
  margin: 0;
}
</style>
