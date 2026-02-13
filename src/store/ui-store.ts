import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ThemeMode, Density, ActivityEntry, ActivityAction } from '@/types'

interface UIState {
  theme: ThemeMode
  density: Density
  animationsEnabled: boolean
  simulatedLatency: number
  simulateErrors: boolean
  activities: ActivityEntry[]
  setTheme: (theme: ThemeMode) => void
  setDensity: (density: Density) => void
  setAnimationsEnabled: (enabled: boolean) => void
  setSimulatedLatency: (ms: number) => void
  setSimulateErrors: (enabled: boolean) => void
  addActivity: (action: ActivityAction, description: string, userId?: string) => void
  resetSession: () => void
}

const initialState = {
  theme: 'light' as ThemeMode,
  density: 'comfortable' as Density,
  animationsEnabled: true,
  simulatedLatency: 400,
  simulateErrors: false,
  activities: [] as ActivityEntry[],
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      ...initialState,
      setTheme: (theme) => {
        set({ theme })
        document.documentElement.classList.toggle('dark', theme === 'dark')
        get().addActivity('settings_changed', `Theme changed to ${theme}`)
      },
      setDensity: (density) => {
        set({ density })
        get().addActivity('settings_changed', `Density changed to ${density}`)
      },
      setAnimationsEnabled: (animationsEnabled) => {
        set({ animationsEnabled })
      },
      setSimulatedLatency: (simulatedLatency) => {
        set({ simulatedLatency })
      },
      setSimulateErrors: (simulateErrors) => {
        set({ simulateErrors })
      },
      addActivity: (action, description, userId) => {
        const entry: ActivityEntry = {
          id: crypto.randomUUID(),
          action,
          description,
          timestamp: new Date().toISOString(),
          userId,
        }
        set((state) => ({
          activities: [entry, ...state.activities].slice(0, 50),
        }))
      },
      resetSession: () => {
        sessionStorage.clear()
        window.location.reload()
      },
    }),
    {
      name: 'minipc-ui-store',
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
      onRehydrateStorage: () => (state) => {
        if (state?.theme === 'dark') {
          document.documentElement.classList.add('dark')
        }
      },
    }
  )
)
