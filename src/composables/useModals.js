import { reactive } from 'vue'

// `track` is the song being added; creating a playlist can also start with one
const modals = reactive({ open: null, track: null })

const openCreatePlaylist = (track = null) => Object.assign(modals, { open: 'create', track })
const openAddToPlaylist = (track) => Object.assign(modals, { open: 'add', track })
const closeModal = () => Object.assign(modals, { open: null, track: null })

export const useModals = () => ({ modals, openCreatePlaylist, openAddToPlaylist, closeModal })
