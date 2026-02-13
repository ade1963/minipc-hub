import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'
import { seedUsers } from '@/data/users'

interface UserState {
  users: User[]
  currentUserId: string | null
  currentUser: () => User | null
  switchUser: (userId: string | null) => void
  isAdmin: () => boolean
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      users: seedUsers,
      currentUserId: 'admin',
      currentUser: () => {
        const { users, currentUserId } = get()
        return users.find((u) => u.id === currentUserId) ?? null
      },
      switchUser: (userId) => {
        set({ currentUserId: userId })
      },
      isAdmin: () => {
        const user = get().currentUser()
        return user?.role === 'admin'
      },
    }),
    {
      name: 'minipc-user-store',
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
      partialize: (state) => ({ currentUserId: state.currentUserId }) as unknown as UserState,
    }
  )
)
