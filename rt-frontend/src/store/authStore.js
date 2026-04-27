import { create } from 'zustand'
import api from '../api/axios'

export const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),

  login: async (email, password) => {
    const { data } = await api.post('/login', { email, password })
    localStorage.setItem('token', data.token)
    set({ user: data.user, token: data.token, isAuthenticated: true })
    return data
  },

  logout: async () => {
    try { await api.post('/logout') } catch {}
    localStorage.removeItem('token')
    set({ user: null, token: null, isAuthenticated: false })
  },

  fetchMe: async () => {
    try {
      const { data } = await api.get('/me')
      set({ user: data, isAuthenticated: true })
    } catch {
      localStorage.removeItem('token')
      set({ user: null, isAuthenticated: false })
    }
  },
}))
