<script setup>
import { computed } from 'vue'
import { usePlayerStore } from '../stores/playerStore'
import { useQueueStore } from '../stores/queueStore'
import { formatTime } from '../utils/formatTime'
import LikeButton from './LikeButton.vue'
import AppIcon from './icons/AppIcon.vue'
import IconNext from './icons/IconNext.vue'
import IconPause from './icons/IconPause.vue'
import IconPlay from './icons/IconPlay2.vue'

const {
  isPlaying,
  currentTrack,
  currentTime,
  duration,
  progress,
  error,
  hasNext,
  hasPrev,
  resumeTrack,
  pauseTrack,
  playNextTrack,
  playPrevTrack
} = usePlayerStore()
const { queue, toggleQueue } = useQueueStore()

const artists = computed(() => currentTrack.value?.artists?.map((artist) => artist.name).join(', '))
const cover = computed(() => currentTrack.value?.album?.images?.at(-1)?.url)
</script>

<template>
  <div v-if="currentTrack || error" class="player-bar">
    <p v-if="error" class="player-error" role="status">{{ error }}</p>
    <div v-if="currentTrack" class="player">
      <div class="track">
        <img :src="cover" alt="" class="cover" />
        <div class="text">
          <p class="title truncate">{{ currentTrack.name }}</p>
          <p class="muted truncate">{{ artists }}</p>
        </div>
        <LikeButton :track="currentTrack" class="like" />
      </div>

      <div class="buttons">
        <button
          type="button"
          class="icon-btn prev-button"
          aria-label="Previous track"
          :disabled="!hasPrev"
          @click="playPrevTrack"
        >
          <IconNext />
        </button>
        <button
          type="button"
          class="play-button"
          :aria-label="isPlaying ? 'Pause' : 'Play'"
          @click="isPlaying ? pauseTrack() : resumeTrack()"
        >
          <IconPause v-if="isPlaying" class="pause-icon" />
          <IconPlay v-else />
        </button>
        <button
          type="button"
          class="icon-btn next-button"
          aria-label="Next track"
          :disabled="!hasNext"
          @click="playNextTrack"
        >
          <IconNext />
        </button>
      </div>

      <div class="timeline">
        <span class="time">{{ formatTime(currentTime) }}</span>
        <div class="progress-bar">
          <div class="progress" :style="{ width: `${progress}%` }"></div>
        </div>
        <span class="time">{{ formatTime(duration) }}</span>
      </div>

      <button
        type="button"
        class="icon-btn queue-button"
        aria-label="Queue"
        title="Queue"
        :aria-expanded="queue.open"
        @click="toggleQueue"
      >
        <AppIcon name="queue" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.player-bar {
  background: var(--surface-raised);
}

.player-error {
  padding: 0.5rem 1rem;
  color: var(--danger);
}

/* Phone: one compact row with the timeline along the top edge */
.player {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem 0.5rem 0.5rem 0.75rem;
}

.track {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.cover {
  flex: none;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 0.25rem;
}

.text {
  min-width: 0;
}

.title {
  font-weight: 600;
}

.text .muted,
.time {
  font-size: 0.875rem;
}

.like,
.time {
  display: none;
}

.buttons {
  display: flex;
  align-items: center;
}

.buttons .icon-btn {
  width: 2.5rem;
  color: var(--text);
}

.buttons .icon-btn svg {
  width: 1.25rem;
  height: 1.25rem;
}

.prev-button {
  transform: rotate(180deg);
}

.play-button {
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 50%;
  color: var(--on-accent);
  background: var(--accent);
}

.pause-icon {
  width: 1.125rem;
}

.timeline {
  position: absolute;
  inset: 0 0 auto;
}

.progress-bar {
  height: 3px;
  background: var(--line);
}

.progress {
  height: 100%;
  background: var(--accent);
}

@media (min-width: 60rem) {
  .player {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr) minmax(0, 1fr);
    grid-template-areas: 'track buttons queue' 'track timeline queue';
    padding: 0.75rem 1.25rem;
  }

  .track {
    grid-area: track;
  }

  .cover {
    width: 3.5rem;
    height: 3.5rem;
  }

  .like {
    display: inline-grid;
  }

  .buttons {
    grid-area: buttons;
    justify-content: center;
    gap: 0.5rem;
  }

  .timeline {
    grid-area: timeline;
    position: static;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .time {
    display: block;
    min-width: 2.5rem;
    color: var(--text-muted);
    font-variant-numeric: tabular-nums;
  }

  .progress-bar {
    flex: 1;
    height: 4px;
    border-radius: 2px;
    overflow: hidden;
  }

  .queue-button {
    grid-area: queue;
    justify-self: end;
  }
}
</style>
