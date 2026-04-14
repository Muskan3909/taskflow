import { create } from 'zustand'
import { User } from '../types'

interface AuthStore {
  user: User | null
  token: string | null
  setAuth: (user: User, token: string) => void
  clearAuth: () => void
  isAuthenticated: () => boolean
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: (() => {
    try { return JSON.parse(localStorage.getItem('tf_user') || 'null') } catch { return null }
  })(),
  token: localStorage.getItem('tf_token'),

  setAuth: (user, token) => {
    localStorage.setItem('tf_token', token)
    localStorage.setItem('tf_user', JSON.stringify(user))
    set({ user, token })
  },

  clearAuth: () => {
    localStorage.removeItem('tf_token')
    localStorage.removeItem('tf_user')
    set({ user: null, token: null })
  },

  isAuthenticated: () => !!get().token && !!get().user,
}))
