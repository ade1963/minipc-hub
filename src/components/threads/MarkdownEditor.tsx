import { useState, useRef, useCallback } from 'react'
import { Bold, Italic, Link2, Code, Eye, Edit, Paperclip, X, File, Send } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import type { Attachment, User } from '@/types'

const MAX_CHAR = 2000
const MAX_FILE_SIZE = 500 * 1024

interface MarkdownEditorProps {
  currentUser?: User
  replyToName?: string | null
  onCancelReply?: () => void
  onSubmit: (content: string, attachments: Attachment[]) => void
}

export function MarkdownEditor({ replyToName, onCancelReply, onSubmit }: MarkdownEditorProps) {
  const [editorMode, setEditorMode] = useState<'write' | 'preview'>('write')
  const [content, setContent] = useState('')
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [fileError, setFileError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleFileAdd = useCallback((files: FileList | null) => {
    if (!files) return
    setFileError(null)

    Array.from(files).forEach((file) => {
      if (file.size > MAX_FILE_SIZE) {
        setFileError(`"${file.name}" is too large (max 500KB)`)
        return
      }
      const reader = new FileReader()
      reader.onload = () => {
        const att: Attachment = {
          id: crypto.randomUUID(),
          name: file.name,
          type: file.type,
          size: file.size,
          dataUrl: reader.result as string,
        }
        setAttachments((prev) => [...prev, att])
      }
      reader.readAsDataURL(file)
    })
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      handleFileAdd(e.dataTransfer.files)
    },
    [handleFileAdd]
  )

  const handleSubmit = () => {
    if (!content.trim()) return
    onSubmit(content.trim(), attachments)
    setContent('')
    setAttachments([])
    setEditorMode('write')
  }

  const insertMarkdown = (prefix: string, suffix: string = '') => {
    const textarea = textareaRef.current
    if (!textarea) return
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selected = content.substring(start, end)
    const replacement = `${prefix}${selected || 'text'}${suffix}`
    setContent(content.substring(0, start) + replacement + content.substring(end))
  }

  return (
    <div className="rounded-lg border bg-card p-4 space-y-3">
      {replyToName && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted px-3 py-1.5 rounded animate-slide-down">
          <span>Replying to {replyToName}</span>
          <button onClick={onCancelReply}><X className="h-3 w-3" /></button>
        </div>
      )}

      <div className="flex items-center gap-1 border-b pb-2">
        <Button
          variant={editorMode === 'write' ? 'secondary' : 'ghost'}
          size="sm" className="h-7 text-xs"
          onClick={() => setEditorMode('write')}
        >
          <Edit className="h-3 w-3 mr-1" />
          Write
        </Button>
        <Button
          variant={editorMode === 'preview' ? 'secondary' : 'ghost'}
          size="sm" className="h-7 text-xs"
          onClick={() => setEditorMode('preview')}
        >
          <Eye className="h-3 w-3 mr-1" />
          Preview
        </Button>
        <Separator orientation="vertical" className="h-5 mx-1" />
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => insertMarkdown('**', '**')}>
          <Bold className="h-3 w-3" />
        </Button>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => insertMarkdown('*', '*')}>
          <Italic className="h-3 w-3" />
        </Button>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => insertMarkdown('[', '](url)')}>
          <Link2 className="h-3 w-3" />
        </Button>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => insertMarkdown('`', '`')}>
          <Code className="h-3 w-3" />
        </Button>
        <Button variant="ghost" size="icon" className="h-7 w-7 ml-auto" onClick={() => fileInputRef.current?.click()}>
          <Paperclip className="h-3 w-3" />
        </Button>
      </div>

      <div className="transition-all duration-200">
        {editorMode === 'write' ? (
          <div onDrop={handleDrop} onDragOver={(e) => e.preventDefault()}>
            <Textarea
              ref={textareaRef}
              className="min-h-[120px] resize-y"
              placeholder="Write your reply... (Markdown supported)"
              value={content}
              onChange={(e) => setContent(e.target.value.slice(0, MAX_CHAR))}
            />
          </div>
        ) : (
          <div className="min-h-[120px] p-3 rounded-md border bg-muted/50 prose prose-sm max-w-none dark:prose-invert">
            {content ? <ReactMarkdown>{content}</ReactMarkdown> : <p className="text-muted-foreground">Nothing to preview</p>}
          </div>
        )}
      </div>

      {fileError && <p className="text-xs text-destructive">{fileError}</p>}

      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {attachments.map((att) => (
            <div key={att.id} className="relative rounded border p-1.5 bg-muted group">
              {att.type.startsWith('image/') ? (
                <img src={att.dataUrl} alt={att.name} className="h-16 rounded" />
              ) : (
                <div className="flex items-center gap-1.5 text-xs px-2 py-1">
                  <File className="h-3 w-3" />
                  <span className="max-w-[80px] truncate">{att.name}</span>
                </div>
              )}
              <button
                onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                className="absolute -top-1.5 -right-1.5 bg-destructive text-destructive-foreground rounded-full h-4 w-4 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => handleFileAdd(e.target.files)}
      />

      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{content.length}/{MAX_CHAR}</span>
        <Button size="sm" onClick={handleSubmit} disabled={!content.trim()}>
          <Send className="h-4 w-4 mr-1" />
          Post Reply
        </Button>
      </div>
    </div>
  )
}
