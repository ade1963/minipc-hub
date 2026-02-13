import { useState } from 'react'
import { Edit, Trash2, Check } from 'lucide-react'
import { File } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { formatDistanceToNow } from 'date-fns'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { ReactionPicker } from './ReactionPicker'
import { cn } from '@/lib/utils'
import type { Comment, User } from '@/types'

const MAX_CHAR = 2000

interface CommentCardProps {
  comment: Comment
  author: User | undefined
  currentUser: User | null
  isAdmin: boolean
  showAvatar: boolean
  onToggleReaction: (commentId: string, emoji: string, userId: string) => void
  onReply: (commentId: string) => void
  replyTo: string | null
  onEditSave: (commentId: string, content: string) => void
  onDeleteRequest: (commentId: string) => void
  animationDelay?: number
}

export function CommentCard({
  comment, author, currentUser, isAdmin, showAvatar,
  onToggleReaction, onReply, replyTo, onEditSave, onDeleteRequest,
  animationDelay = 0,
}: CommentCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editContent, setEditContent] = useState('')
  const isAdminComment = author?.role === 'admin'

  const canModify = currentUser && (currentUser.id === comment.authorId || isAdmin)

  const handleEditStart = () => {
    setIsEditing(true)
    setEditContent(comment.content)
  }

  const handleEditSave = () => {
    if (!editContent.trim()) return
    onEditSave(comment.id, editContent.trim())
    setIsEditing(false)
    setEditContent('')
  }

  const handleEditCancel = () => {
    setIsEditing(false)
    setEditContent('')
  }

  return (
    <div
      className={cn('flex gap-3 animate-fade-in-up', !showAvatar && 'ml-[52px]')}
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      {showAvatar && (
        <Avatar className="h-10 w-10 shrink-0">
          <AvatarFallback className={cn(
            'text-sm',
            isAdminComment && 'bg-primary/10 text-primary'
          )}>
            {author?.name[0]?.toUpperCase() ?? '?'}
          </AvatarFallback>
        </Avatar>
      )}
      <div className="flex-1 min-w-0">
        {showAvatar && (
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-semibold">{author?.name ?? 'Unknown'}</span>
            {isAdminComment && (
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">Admin</Badge>
            )}
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
            </span>
            {canModify && !isEditing && (
              <div className="flex gap-1 ml-auto">
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleEditStart}>
                  <Edit className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost" size="icon"
                  className="h-6 w-6 text-destructive hover:text-destructive"
                  onClick={() => onDeleteRequest(comment.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            )}
          </div>
        )}

        {isEditing ? (
          <div className="space-y-2">
            <Textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value.slice(0, MAX_CHAR))}
              className="min-h-[80px] resize-y"
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleEditSave} disabled={!editContent.trim()}>
                <Check className="h-3 w-3 mr-1" />
                Save
              </Button>
              <Button variant="ghost" size="sm" onClick={handleEditCancel}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className={cn(
            'rounded-lg p-3 text-sm prose prose-sm max-w-none dark:prose-invert',
            isAdminComment
              ? 'bg-primary/5 border border-primary/10'
              : 'bg-muted'
          )}>
            <ReactMarkdown>{comment.content}</ReactMarkdown>
          </div>
        )}

        {!isEditing && comment.attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {comment.attachments.map((att) => (
              <div key={att.id} className="rounded border p-2 bg-muted">
                {att.type.startsWith('image/') ? (
                  <img src={att.dataUrl} alt={att.name} className="max-h-32 rounded" />
                ) : (
                  <div className="flex items-center gap-1.5 text-xs">
                    <File className="h-3 w-3" />
                    {att.name}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {!isEditing && (
          <div className="flex items-center gap-1.5 mt-2 flex-wrap">
            {comment.reactions.map((r) => (
              <button
                key={r.emoji}
                onClick={() => currentUser && onToggleReaction(comment.id, r.emoji, currentUser.id)}
                className={cn(
                  'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs transition-all active:scale-110',
                  currentUser && r.userIds.includes(currentUser.id)
                    ? 'bg-primary/10 border-primary/30 text-primary'
                    : 'hover:bg-muted'
                )}
              >
                <span>{r.emoji}</span>
                <span>{r.userIds.length}</span>
              </button>
            ))}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <ReactionPicker
                    onSelect={(emoji) => currentUser && onToggleReaction(comment.id, emoji, currentUser.id)}
                  />
                </TooltipTrigger>
                <TooltipContent>Add reaction</TooltipContent>
              </Tooltip>
            </TooltipProvider>
            {currentUser && (
              <button
                onClick={() => onReply(replyTo === comment.id ? '' : comment.id)}
                className="text-xs text-muted-foreground hover:text-foreground ml-1"
              >
                Reply
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
