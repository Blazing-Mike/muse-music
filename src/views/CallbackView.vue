<script setup>
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const { completeLogin } = useAuth()
const route = useRoute()
const router = useRouter()

onMounted(async () => {
  await completeLogin(route.query)
  // Replace, so the one-time code does not stay in the browser history.
  router.replace({ name: 'home' })
})
</script>

<template>
  <p class="page">Signing you in...</p>
</template>
