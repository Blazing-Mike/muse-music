<script setup>
import { computed, watch } from 'vue'
import { useLikedStore } from '../stores/likedStore'
import AppIcon from './icons/AppIcon.vue'

const props = defineProps({ track: { type: Object, required: true } })

const { isLiked, wantLiked, toggleLiked } = useLikedStore()
const active = computed(() => isLiked(props.track.uri))

watch(() => props.track.uri, wantLiked, { immediate: true })
</script>

<template>
  <button
    type="button"
    class="icon-btn"
    :aria-pressed="active"
    :aria-label="`Like ${track.name}`"
    :title="active ? 'Remove from Liked Songs' : 'Add to Liked Songs'"
    @click="toggleLiked(track)"
  >
    <AppIcon name="heart" :filled="active" />
  </button>
</template>
