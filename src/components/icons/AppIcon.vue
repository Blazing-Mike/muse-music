<script setup>
defineProps({
  name: { type: String, required: true },
  filled: { type: Boolean, default: false }
})

const paths = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  heart: 'M12 20S4 15 4 9a4.3 4.3 0 0 1 8-2.2A4.3 4.3 0 0 1 20 9c0 6-8 11-8 11z',
  library: 'M5 4v16M10 4v16M14.5 4.8l4.5 15',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5a7.5 7.5 0 0 1 15 0',
  plus: 'M12 5v14M5 12h14',
  queue: 'M4 6h16M4 12h10M4 18h10M17.5 12v7l4-3.5z',
  close: 'M6 6l12 12M18 6L6 18'
}
</script>

<template>
  <svg
    width="1.375rem"
    height="1.375rem"
    viewBox="0 0 24 24"
    :fill="filled ? 'currentColor' : 'none'"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="paths[name]" />
  </svg>
</template>
