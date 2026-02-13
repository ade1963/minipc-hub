import type { User } from '@/types'

export const seedUsers: User[] = [
  {
    id: 'admin',
    name: 'Admin',
    avatar: '',
    role: 'admin',
  },
  {
    id: 'alex',
    name: 'Alex',
    avatar: '',
    role: 'user',
  },
  {
    id: 'guest',
    name: 'Guest',
    avatar: '',
    role: 'guest',
  },
]
