import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../lib/api'

export const useAuthStore = create(
    persist(
        (set, get) => ({
            user: null,
            accessToken: null,
            isAuthenticated: false,

            setAccessToken: (token) => set({ accessToken: token }),

            login: async (username, password) => {
                const response = await api.post('/auth/login', { username, password })
                const { accessToken, user } = response.data.data
                set({ accessToken, user, isAuthenticated: true })
                return user
            },

            logout: async () => {
                try {
                    await api.post('/auth/logout')
                } catch {
                    // Ignore logout errors
                } finally {
                    set({ user: null, accessToken: null, isAuthenticated: false })
                }
            },

            fetchMe: async () => {
                const response = await api.get('/auth/me')
                set({ user: response.data.data })
                return response.data.data
            },
        }),
        {
            name: 'sidesa-auth',
            partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
            // Don't persist accessToken — it's short-lived
        }
    )
)
