<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AddToPlaylistModal from './components/AddToPlaylistModal.vue'
import CreatePlaylistModal from './components/CreatePlaylistModal.vue'
import MusePlayer from './components/MusePlayer.vue'
import NavLinks from './components/NavLinks.vue'
import QueuePanel from './components/QueuePanel.vue'
import SideBar from './components/SideBar.vue'
import AppIcon from './components/icons/AppIcon.vue'
import { useAuth } from './composables/useAuth'
import { useModals } from './composables/useModals'
import { useToast } from './composables/useToast'
import { useLikedStore } from './stores/likedStore'
import { usePlayerStore } from './stores/playerStore'
import { usePlaylistsStore } from './stores/playlistsStore'
import { useQueueStore } from './stores/queueStore'

const { login, isAuthenticated, logout, authError } = useAuth()
const { connectPlayer, disconnectPlayer } = usePlayerStore()
const { loadPlaylists, resetPlaylists } = usePlaylistsStore()
const { resetLiked } = useLikedStore()
const { queue, closeQueue, resetQueue } = useQueueStore()
const { modals, closeModal } = useModals()
const { message: toast } = useToast()
const router = useRouter()
const route = useRoute()
const main = ref(null)

const startSession = () => {
  // Connect early, so the player is ready by the first click
  connectPlayer()
  loadPlaylists()
}

if (isAuthenticated.value) startSession()

// Covers both the log out button and a session that could not be renewed
watch(isAuthenticated, (loggedIn) => {
  if (loggedIn) {
    startSession()
  } else {
    disconnectPlayer()
    resetPlaylists()
    resetLiked()
    resetQueue()
    closeModal()
    router.push({ name: 'home' })
  }
})

// The page scrolls inside <main>, so the browser does not reset it between pages
watch(
  () => route.path,
  () => main.value?.scrollTo(0, 0),
  { flush: 'post' }
)
</script>

<template>
  <div class="shell" :class="{ 'signed-out': !isAuthenticated }">
    <SideBar v-if="isAuthenticated" class="side" />

    <main ref="main">
      <div class="topbar">
        <RouterLink to="/" class="logo">Muse</RouterLink>
        <template v-if="isAuthenticated">
          <RouterLink to="/profile" class="icon-btn" aria-label="Profile" title="Profile">
            <AppIcon name="user" />
          </RouterLink>
          <button type="button" class="btn" @click="logout">Log out</button>
        </template>
        <button v-else type="button" class="btn" @click="login">Log in</button>
      </div>
      <p v-if="authError" class="auth-error" role="alert">{{ authError }}</p>
      <RouterView />
    </main>

    <QueuePanel v-if="queue.open" class="queue-panel" />
    <MusePlayer class="player-area" />
    <!-- On a phone the queue covers the page, so choosing a tab has to close it -->
    <NavLinks v-if="isAuthenticated" class="tabs" @click="closeQueue" />
  </div>

  <CreatePlaylistModal v-if="modals.open === 'create'" />
  <AddToPlaylistModal v-if="modals.open === 'add'" />

  <div class="toast-area" role="status">
    <p v-if="toast" class="toast">{{ toast }}</p>
  </div>
</template>

<style scoped>
/* Phone: page, player, then tabs. The queue covers the page while open. */
.shell {
  height: 100dvh;
  display: grid;
  grid-template: 'main' minmax(0, 1fr) 'player' auto 'tabs' auto / minmax(0, 1fr);
}

main,
.queue-panel {
  grid-area: main;
}

main {
  overflow-y: auto;
}

.queue-panel {
  z-index: 1;
}

.side {
  display: none;
}

.player-area {
  grid-area: player;
}

.tabs {
  grid-area: tabs;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  padding-bottom: env(safe-area-inset-bottom);
  background: var(--surface);
  border-top: 1px solid var(--line);
}

.tabs :deep(a) {
  display: grid;
  justify-items: center;
  gap: 0.125rem;
  padding: 0.5rem 0.25rem;
  font-size: 0.75rem;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
  padding: 0.75rem var(--gutter) 0;
}

.logo {
  margin-right: auto;
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 750;
  letter-spacing: -0.03em;
  color: var(--accent);
}

.auth-error {
  margin: 0.75rem var(--gutter) 0;
  color: var(--danger);
}

.toast-area {
  position: fixed;
  inset: auto 1rem 9rem;
  z-index: 10;
  display: grid;
  justify-items: center;
  pointer-events: none;
}

.toast {
  padding: 0.625rem 1rem;
  border-radius: var(--radius);
  color: var(--bg);
  background: var(--text);
  font-weight: 600;
}

@media (min-width: 60rem) {
  .shell {
    grid-template:
      'side main queue' minmax(0, 1fr)
      'player player player' auto
      / 15rem minmax(0, 1fr) auto;
  }

  .shell.signed-out {
    grid-template: 'main' minmax(0, 1fr) / minmax(0, 1fr);
  }

  .side {
    grid-area: side;
    display: flex;
  }

  .queue-panel {
    grid-area: queue;
    width: 20rem;
  }

  .tabs,
  .shell:not(.signed-out) .logo {
    display: none;
  }
}
</style>
