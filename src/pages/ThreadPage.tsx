import { useParams, useNavigate } from 'react-router-dom'
import { useState, useMemo } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { ErrorState } from '@/components/shared/ErrorState'
import { Skeleton } from '@/components/shared/SkeletonCard'
import { CommentCard } from '@/components/threads/CommentCard'
import { MarkdownEditor } from '@/components/threads/MarkdownEditor'
import { useThemeStore } from '@/store/theme-store'
import { useCommentStore } from '@/store/comment-store'
import { useUserStore } from '@/store/user-store'
import { useSimulatedQuery } from '@/hooks/use-simulated-query'
import { toast } from '@/hooks/use-toast'

export function ThreadPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const getTheme = useThemeStore((s) => s.getTheme)
  const getCommentsByTheme = useCommentStore((s) => s.getCommentsByTheme)
  const addComment = useCommentStore((s) => s.addComment)
  const editComment = useCommentStore((s) => s.editComment)
  const deleteComment = useCommentStore((s) => s.deleteComment)
  const toggleReaction = useCommentStore((s) => s.toggleReaction)
  const users = useUserStore((s) => s.users)
  const currentUserId = useUserStore((s) => s.currentUserId)
  const currentUser = useMemo(() => users.find((u) => u.id === currentUserId) ?? null, [users, currentUserId])
  const isAdmin = currentUser?.role === 'admin'

  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null)

  const { data: theme, isLoading: themeLoading, error: themeError, refetch: refetchTheme } = useSimulatedQuery(
    () => getTheme(id!), [id]
  )

  const allComments = useCommentStore((s) => s.comments)
  const { data: comments, isLoading: commentsLoading } = useSimulatedQuery(
    () => getCommentsByTheme(id!), [id, allComments]
  )

  const handleDeleteConfirm = () => {
    if (!deletingCommentId) return
    deleteComment(deletingCommentId)
    setDeleteDialogOpen(false)
    setDeletingCommentId(null)
    toast({ title: 'Comment deleted', description: 'The comment has been removed.' })
  }

  const replyToAuthorName = useMemo(() => {
    if (!replyTo || !comments) return null
    const comment = comments.find((c) => c.id === replyTo)
    if (!comment) return null
    return users.find((u) => u.id === comment.authorId)?.name ?? null
  }, [replyTo, comments, users])

  if (themeLoading || commentsLoading) {
    return (
      <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
        <div className="space-y-4 mt-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="h-10 w-10 rounded-full shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-20 w-full rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (themeError) return <ErrorState message={themeError} onRetry={refetchTheme} />
  if (!theme) return <ErrorState message="Thread not found" onRetry={() => navigate('/themes')} />

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-6 animate-page-in">
      <div>
        <Button variant="ghost" size="sm" onClick={() => navigate('/themes')} className="mb-2">
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to discussions
        </Button>
        <h1 className="text-xl font-bold">{theme.title}</h1>
        <p className="text-sm text-muted-foreground mt-1">{theme.description}</p>
        <div className="flex gap-1.5 mt-2">
          {theme.tags.map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
          ))}
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        {comments?.map((comment, idx) => {
          const author = users.find((u) => u.id === comment.authorId)
          const prevComment = idx > 0 ? comments[idx - 1] : null
          const showAvatar = !prevComment || prevComment.authorId !== comment.authorId

          return (
            <CommentCard
              key={comment.id}
              comment={comment}
              author={author}
              currentUser={currentUser}
              isAdmin={isAdmin}
              showAvatar={showAvatar}
              onToggleReaction={toggleReaction}
              onReply={(id) => setReplyTo(id || null)}
              replyTo={replyTo}
              onEditSave={(commentId, content) => {
                editComment(commentId, content)
                toast({ title: 'Comment updated', description: 'Your changes have been saved.' })
              }}
              onDeleteRequest={(commentId) => {
                setDeletingCommentId(commentId)
                setDeleteDialogOpen(true)
              }}
              animationDelay={idx * 50}
            />
          )
        })}
      </div>

      {currentUser ? (
        <MarkdownEditor
          currentUser={currentUser}
          replyToName={replyToAuthorName}
          onCancelReply={() => setReplyTo(null)}
          onSubmit={(content, attachments) => {
            addComment({
              themeId: id!,
              authorId: currentUser.id,
              content,
              attachments,
              replyToId: replyTo ?? undefined,
            })
            setReplyTo(null)
            toast({ title: 'Reply posted', description: 'Your comment has been added.' })
          }}
        />
      ) : (
        <div className="text-center py-6 text-sm text-muted-foreground">
          Log in to join the discussion
        </div>
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Comment</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this comment? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
