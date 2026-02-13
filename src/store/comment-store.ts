import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Comment } from '@/types'
import { seedComments } from '@/data/threads'
import { useUIStore } from './ui-store'

interface CommentState {
  comments: Comment[]
  getCommentsByTheme: (themeId: string) => Comment[]
  addComment: (comment: Omit<Comment, 'id' | 'createdAt' | 'reactions'>) => void
  editComment: (commentId: string, content: string) => void
  deleteComment: (commentId: string) => void
  toggleReaction: (commentId: string, emoji: string, userId: string) => void
}

export const useCommentStore = create<CommentState>()(
  persist(
    (set, get) => ({
      comments: seedComments,
      getCommentsByTheme: (themeId) =>
        get().comments.filter((c) => c.themeId === themeId),
      addComment: (comment) => {
        const newComment: Comment = {
          ...comment,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          reactions: [],
        }
        set((state) => ({ comments: [...state.comments, newComment] }))
        // Import theme store dynamically to avoid circular dependency
        import('./theme-store').then(({ useThemeStore }) => {
          useThemeStore.getState().incrementMessageCount(comment.themeId)
        })
        useUIStore.getState().addActivity('comment_posted', 'New comment posted')
      },
      editComment: (commentId, content) => {
        set((state) => ({
          comments: state.comments.map((c) =>
            c.id === commentId ? { ...c, content } : c
          ),
        }))
        useUIStore.getState().addActivity('comment_edited', 'Comment edited')
      },
      deleteComment: (commentId) => {
        const comment = get().comments.find((c) => c.id === commentId)
        set((state) => ({
          comments: state.comments.filter((c) => c.id !== commentId),
        }))
        if (comment) {
          // Import theme store dynamically to avoid circular dependency
          import('./theme-store').then(({ useThemeStore }) => {
            useThemeStore.getState().decrementMessageCount(comment.themeId)
          })
        }
        useUIStore.getState().addActivity('comment_deleted', 'Comment deleted')
      },
      toggleReaction: (commentId, emoji, userId) => {
        set((state) => ({
          comments: state.comments.map((c) => {
            if (c.id !== commentId) return c
            const existingReaction = c.reactions.find((r) => r.emoji === emoji)
            if (existingReaction) {
              const hasReacted = existingReaction.userIds.includes(userId)
              const updatedReactions = c.reactions
                .map((r) => {
                  if (r.emoji !== emoji) return r
                  return {
                    ...r,
                    userIds: hasReacted
                      ? r.userIds.filter((id) => id !== userId)
                      : [...r.userIds, userId],
                  }
                })
                .filter((r) => r.userIds.length > 0)
              return { ...c, reactions: updatedReactions }
            }
            return {
              ...c,
              reactions: [...c.reactions, { emoji, userIds: [userId] }],
            }
          }),
        }))
      },
    }),
    {
      name: 'minipc-comment-store',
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
