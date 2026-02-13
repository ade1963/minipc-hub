import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Theme } from '@/types'
import { seedThemes } from '@/data/threads'
import { useUIStore } from './ui-store'

interface ThemeState {
  themes: Theme[]
  getTheme: (id: string) => Theme | undefined
  addTheme: (theme: Theme) => void
  incrementMessageCount: (themeId: string) => void
  decrementMessageCount: (themeId: string) => void
  getAllTags: () => string[]
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      themes: seedThemes,
      getTheme: (id) => get().themes.find((t) => t.id === id),
      addTheme: (theme) => {
        set((state) => ({ themes: [...state.themes, theme] }))
        useUIStore.getState().addActivity('theme_created', `Thread "${theme.title}" created`)
      },
      incrementMessageCount: (themeId) => {
        set((state) => ({
          themes: state.themes.map((t) =>
            t.id === themeId
              ? { ...t, messageCount: t.messageCount + 1, lastActivityAt: new Date().toISOString() }
              : t
          ),
        }))
      },
      decrementMessageCount: (themeId) => {
        set((state) => ({
          themes: state.themes.map((t) =>
            t.id === themeId
              ? { ...t, messageCount: Math.max(0, t.messageCount - 1), lastActivityAt: new Date().toISOString() }
              : t
          ),
        }))
      },
      getAllTags: () => {
        const { themes } = get()
        return [...new Set(themes.flatMap((t) => t.tags))]
      },
    }),
    {
      name: 'minipc-theme-store',
      storage: {
        getItem: (name) => {
          const str = sessionStorage.getItem(name)
          return str ? JSON.parse(str) : null
        },
        setItem: (name, value) => {
          sessionStorage.setItem(name, JSON.stringify(value))
        },
        removeItem: (name) => {
          sessionStorage.removeItem(name)
        },
      },
    }
  )
)
