import { useState } from 'react'
import { SmilePlus } from 'lucide-react'

const EMOJI_OPTIONS = ['\u{1F44D}', '\u{1F44E}', '\u{1F525}', '\u{2764}\u{FE0F}', '\u{1F602}', '\u{1F914}', '\u{2705}', '\u{1F64F}']

interface ReactionPickerProps {
  onSelect: (emoji: string) => void
}

export function ReactionPicker({ onSelect }: ReactionPickerProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="inline-flex items-center justify-center rounded-full border h-6 w-6 text-xs hover:bg-muted transition-colors"
      >
        <SmilePlus className="h-3 w-3" />
      </button>
      {open && (
        <div className="absolute bottom-full left-0 mb-1 flex gap-1 bg-popover border rounded-lg p-1.5 shadow-md z-10">
          {EMOJI_OPTIONS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => { onSelect(emoji); setOpen(false) }}
              className="h-7 w-7 flex items-center justify-center rounded hover:bg-muted text-sm transition-transform hover:scale-110"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
