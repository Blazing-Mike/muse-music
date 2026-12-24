<script setup>
import AppIcon from './icons/AppIcon.vue'

defineProps({
  playlist: {
    type: Object,
    required: true
  }
})
</script>

<template>
  <RouterLink :to="{ name: 'playlist', params: { id: playlist.id } }" class="playlist-card">
    <img v-if="playlist.images?.length" :src="playlist.images[0].url" alt="" class="cover" />
    <div v-else class="cover empty"><AppIcon name="library" /></div>
    <h3 class="truncate">{{ playlist.name }}</h3>
  </RouterLink>
</template>

<style scoped>
.playlist-card {
  min-width: 0;
  border-radius: var(--radius);
}

.empty {
  display: grid;
  place-items: center;
  color: var(--text-muted);
}

h3 {
  margin-top: 0.625rem;
  padding-bottom: 0.125rem;
  font-size: 1rem;
  font-weight: 600;
}

.playlist-card:hover h3 {
  color: var(--accent);
}
</style>
