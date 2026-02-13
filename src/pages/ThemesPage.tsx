import { Link } from 'react-router-dom'
import { MessageSquare, Clock, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorState } from '@/components/shared/ErrorState'
import { SkeletonCard } from '@/components/shared/SkeletonCard'
import { useThemeStore } from '@/store/theme-store'
import { useUserStore } from '@/store/user-store'
import { useSimulatedQuery } from '@/hooks/use-simulated-query'
import { toast } from '@/hooks/use-toast'
import { formatDistanceToNow } from 'date-fns'
import { useState, useMemo } from 'react'

export function ThemesPage() {
  const allThemes = useThemeStore((s) => s.themes)
  const getAllTags = useThemeStore((s) => s.getAllTags)
  const addTheme = useThemeStore((s) => s.addTheme)
  const users = useUserStore((s) => s.users)
  const currentUserId = useUserStore((s) => s.currentUserId)
  const currentUser = useMemo(() => users.find((u) => u.id === currentUserId) ?? null, [users, currentUserId])
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  const [dialogOpen, setDialogOpen] = useState(false)
  const [formTitle, setFormTitle] = useState('')
  const [formDescription, setFormDescription] = useState('')
  const [formTags, setFormTags] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  const { data: themes, isLoading, error, refetch } = useSimulatedQuery(
    () => allThemes,
    [allThemes]
  )

  const allTags = useMemo(() => getAllTags(), [allThemes])

  const filtered = useMemo(() => {
    if (!themes) return []
    if (selectedTags.length === 0) return themes
    return themes.filter((t) => selectedTags.some((tag) => t.tags.includes(tag)))
  }, [themes, selectedTags])

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
  }

  const openNewThreadDialog = () => {
    setFormTitle('')
    setFormDescription('')
    setFormTags('')
    setFormError(null)
    setDialogOpen(true)
  }

  const handleCreateThread = () => {
    if (!formTitle.trim()) {
      setFormError('Title is required')
      return
    }
    if (!formDescription.trim()) {
      setFormError('Description is required')
      return
    }
    if (!currentUser) return

    const tags = formTags.split(',').map((t) => t.trim()).filter(Boolean)

    addTheme({
      id: crypto.randomUUID(),
      title: formTitle.trim(),
      description: formDescription.trim(),
      tags,
      authorId: currentUser.id,
      createdAt: new Date().toISOString(),
      messageCount: 0,
      lastActivityAt: new Date().toISOString(),
    })

    setDialogOpen(false)
    toast({ title: 'Thread created', description: `"${formTitle.trim()}" has been posted.` })
  }

  if (error) return <ErrorState message={error} onRetry={refetch} />

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-4 animate-page-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Community Discussions</h1>
          <p className="text-sm text-muted-foreground">Share experiences and ask questions about mini PCs</p>
        </div>
        {currentUser && (
          <Button size="sm" onClick={openNewThreadDialog}>
            <Plus className="h-4 w-4 mr-1" />
            New Thread
          </Button>
        )}
      </div>

      {/* Tag filters */}
      <div className="flex flex-wrap gap-2">
        {allTags.map((tag) => (
          <Badge
            key={tag}
            variant={selectedTags.includes(tag) ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => toggleTag(tag)}
          >
            {tag}
          </Badge>
        ))}
        {selectedTags.length > 0 && (
          <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => setSelectedTags([])}>
            Clear
          </Button>
        )}
      </div>

      {/* Threads list */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No discussions yet"
          description="Start a conversation about your favorite mini PCs."
          action={currentUser ? (
            <Button onClick={openNewThreadDialog}>
              <Plus className="h-4 w-4 mr-1" />
              New Thread
            </Button>
          ) : undefined}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((theme) => {
            const author = users.find((u) => u.id === theme.authorId)
            return (
              <Link
                key={theme.id}
                to={`/themes/${theme.id}`}
                className="block rounded-lg border bg-card p-4 hover:shadow-md transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold truncate">{theme.title}</h3>
                      {author?.role === 'admin' && (
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 shrink-0">Admin</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{theme.description}</p>
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="flex gap-1.5">
                        {theme.tags.map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                        ))}
                      </div>
                      <Separator className="h-4" orientation="vertical" />
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MessageSquare className="h-3 w-3" />
                        {theme.messageCount}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {formatDistanceToNow(new Date(theme.lastActivityAt), { addSuffix: true })}
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      {/* New Thread Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Thread</DialogTitle>
            <DialogDescription>Start a new discussion in the community.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {formError && (
              <div className="text-sm text-destructive bg-destructive/10 rounded p-2">{formError}</div>
            )}
            <div className="space-y-1.5">
              <Label>Title</Label>
              <Input
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="What's your topic?"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Describe your topic or question..."
                className="min-h-[100px]"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Tags (comma separated)</Label>
              <Input
                value={formTags}
                onChange={(e) => setFormTags(e.target.value)}
                placeholder="e.g. review, comparison, help"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateThread}>Create Thread</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
