<script setup>
import { onMounted, ref } from 'vue'
import AppIcon from './icons/AppIcon.vue'

defineProps({ title: { type: String, required: true } })
defineEmits(['close'])

const dialog = ref(null)

// showModal keeps keyboard focus inside and closes on Escape
onMounted(() => dialog.value.showModal())
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="modal-title"
    @close="$emit('close')"
    @click.self="dialog.close()"
  >
    <div class="content">
      <header>
        <h2 id="modal-title">{{ title }}</h2>
        <button type="button" class="icon-btn" aria-label="Close" @click="dialog.close()">
          <AppIcon name="close" />
        </button>
      </header>
      <slot />
    </div>
  </dialog>
</template>

<style scoped>
dialog {
  width: min(26rem, calc(100vw - 2rem));
  max-height: min(36rem, calc(100dvh - 2rem));
  margin: auto;
  padding: 0;
  color: var(--text);
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 0.75rem;
}

dialog::backdrop {
  background: rgb(0 0 0 / 65%);
}

.content {
  padding: 1.25rem;
}

header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

h2 {
  font-size: 1.375rem;
}
</style>
