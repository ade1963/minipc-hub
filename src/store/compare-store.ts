import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface CompareState {
  selectedIds: string[]
  addDevice: (id: string) => void
  removeDevice: (id: string) => void
  clearAll: () => void
  isSelected: (id: string) => boolean
  isFull: () => boolean
}

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      selectedIds: [],
      addDevice: (id) => {
        const { selectedIds } = get()
        if (selectedIds.length >= 4 || selectedIds.includes(id)) return
        set({ selectedIds: [...selectedIds, id] })
      },
      removeDevice: (id) => {
        set((state) => ({
          selectedIds: state.selectedIds.filter((sid) => sid !== id),
        }))
      },
      clearAll: () => set({ selectedIds: [] }),
      isSelected: (id) => get().selectedIds.includes(id),
      isFull: () => get().selectedIds.length >= 4,
    }),
    {
      name: 'minipc-compare-store',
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
