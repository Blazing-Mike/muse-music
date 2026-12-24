<script setup>
defineProps({
  artist: {
    type: Object,
    required: true
  }
})
</script>

<template>
  <div class="artist-card">
    <img v-if="artist.images?.length" :src="artist.images[0].url" alt="" class="cover" />
    <div v-else class="cover"></div>
    <p class="truncate">{{ artist.name }}</p>
  </div>
</template>

<style scoped>
.artist-card {
  min-width: 0;
  text-align: center;
}

.cover {
  border-radius: 50%;
}

p {
  margin-top: 0.625rem;
  font-weight: 600;
}
</style>
