import { ref } from 'vue'

const message = ref('')
let timer = null

const showToast = (text) => {
  message.value = text
  clearTimeout(timer)
  timer = setTimeout(() => (message.value = ''), 4000)
}

export const useToast = () => ({ message, showToast })
