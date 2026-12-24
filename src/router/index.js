import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/callback',
      name: 'callback',
      component: () => import('../views/CallbackView.vue')
    },
    {
      path: '/profile',
      name: 'profile',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      meta: { requiresAuth: true },
      component: () => import('../views/ProfileView.vue')
    },
    {
      path: '/playlists',
      name: 'playlists',
      meta: { requiresAuth: true },
      component: () => import('../views/PlaylistsView.vue')
    },
    {
      path: '/playlist/:id',
      name: 'playlist',
      meta: { requiresAuth: true },
      component: () => import('../views/PlaylistDetailsView.vue')
    },
    {
      path: '/liked',
      name: 'liked',
      meta: { requiresAuth: true },
      component: () => import('../views/LikedSongsView.vue')
    },
    {
      path: '/search',
      name: 'search',
      meta: { requiresAuth: true },
      component: () => import('../views/SearchView.vue')
    }
  ]
})

router.beforeEach((to) => {
  const { isAuthenticated } = useAuth()
  if (to.meta.requiresAuth && !isAuthenticated.value) {
    return { name: 'home' }
  }
})

export default router
