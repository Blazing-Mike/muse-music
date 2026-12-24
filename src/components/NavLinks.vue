<script setup>
import AppIcon from './icons/AppIcon.vue'
import IconSearch from './icons/IconSearch.vue'

const links = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/search', label: 'Search' },
  { to: '/liked', label: 'Liked Songs', icon: 'heart' },
  { to: '/playlists', label: 'Playlists', icon: 'library' }
]
</script>

<template>
  <nav aria-label="Main">
    <RouterLink v-for="link in links" :key="link.to" :to="link.to">
      <AppIcon v-if="link.icon" :name="link.icon" />
      <IconSearch v-else class="search-icon" aria-hidden="true" />
      <span>{{ link.label }}</span>
    </RouterLink>
  </nav>
</template>

<style scoped>
a {
  color: var(--text-muted);
  font-weight: 600;
  border-radius: var(--radius);
  transition: color 0.15s;
}

a:hover {
  color: var(--text);
}

.router-link-exact-active {
  color: var(--accent);
}

.search-icon {
  width: 1.375rem;
  height: 1.375rem;
}
</style>
