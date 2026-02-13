import { Monitor, Bookmark, BookmarkCheck, GitCompareArrows, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import type { Device } from '@/types'

interface DeviceCardProps {
  variant: 'grid' | 'list'
  device: Device
  isCompareSelected: boolean
  compareFull: boolean
  onToggleCompare: () => void
  onToggleBookmark: () => void
  onViewSpecs?: () => void
  onNavigate: () => void
  features: { key: string; label: string; unit?: string }[]
}

export function DeviceCard({
  variant, device, isCompareSelected, compareFull,
  onToggleCompare, onToggleBookmark, onViewSpecs, onNavigate, features,
}: DeviceCardProps) {
  if (variant === 'list') {
    return <DeviceCardList {...{ device, isCompareSelected, compareFull, onToggleCompare, onToggleBookmark, onNavigate, features }} />
  }
  return <DeviceCardGrid {...{ device, isCompareSelected, compareFull, onToggleCompare, onToggleBookmark, onViewSpecs, onNavigate, features }} />
}

function DeviceCardGrid({
  device, isCompareSelected, compareFull, onToggleCompare, onToggleBookmark, onViewSpecs, onNavigate, features,
}: Omit<DeviceCardProps, 'variant'>) {
  const keySpecs = features.slice(0, 4)

  return (
    <div className={cn(
      'rounded-lg border bg-card overflow-hidden group',
      'transition-all duration-200 hover:shadow-lg hover:scale-[1.02]',
      isCompareSelected && 'ring-2 ring-primary animate-ring-pulse'
    )}>
      <div
        className="h-40 bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center cursor-pointer overflow-hidden"
        onClick={onNavigate}
      >
        {device.image ? (
          <img src={device.image} alt={device.name} className="h-full w-full object-contain p-2 group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <Monitor className="h-16 w-16 text-muted-foreground/40" />
        )}
      </div>
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div className="cursor-pointer" onClick={onNavigate}>
            <h3 className="font-semibold group-hover:text-primary transition-colors">{device.name}</h3>
            <p className="text-sm text-muted-foreground">{device.brand}</p>
          </div>
          <button onClick={onToggleBookmark} className="text-muted-foreground hover:text-primary transition-transform active:scale-125">
            {device.bookmarked
              ? <BookmarkCheck className="h-5 w-5 text-primary animate-bookmark-pop" />
              : <Bookmark className="h-5 w-5" />}
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {keySpecs.map((f) => {
            const val = device.featureValues[f.key]
            if (val === undefined || val === null) return null
            return (
              <Badge key={f.key} variant="secondary" className="text-xs">
                {typeof val === 'boolean' ? (val ? f.label : null) : String(val)}
                {f.unit ? ` ${f.unit}` : ''}
              </Badge>
            )
          }).filter(Boolean)}
        </div>
        <div className="text-lg font-bold text-primary">${device.price}</div>
        <Separator />
        <div className="flex gap-2">
          {onViewSpecs && (
            <Button variant="outline" size="sm" className="flex-1" onClick={onViewSpecs}>
              Specs
            </Button>
          )}
          <Button
            variant={isCompareSelected ? 'secondary' : 'outline'}
            size="sm"
            onClick={onToggleCompare}
            disabled={!isCompareSelected && compareFull}
          >
            <GitCompareArrows className="h-4 w-4" />
            {isCompareSelected && <Check className="h-3 w-3" />}
          </Button>
        </div>
      </div>
    </div>
  )
}

function DeviceCardList({
  device, isCompareSelected, compareFull, onToggleCompare, onToggleBookmark, onNavigate, features,
}: Omit<DeviceCardProps, 'variant' | 'onViewSpecs'>) {
  const keySpecs = features.slice(0, 3)

  return (
    <div className={cn(
      'rounded-lg border bg-card p-4 flex gap-4 items-center',
      'transition-all duration-200 hover:shadow-lg hover:scale-[1.01]',
      isCompareSelected && 'ring-2 ring-primary animate-ring-pulse'
    )}>
      <div
        className="h-20 w-20 rounded-md bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center cursor-pointer shrink-0 overflow-hidden"
        onClick={onNavigate}
      >
        {device.image ? (
          <img src={device.image} alt={device.name} className="h-full w-full object-contain p-1" />
        ) : (
          <Monitor className="h-8 w-8 text-muted-foreground/40" />
        )}
      </div>
      <div className="flex-1 min-w-0 cursor-pointer" onClick={onNavigate}>
        <h3 className="font-semibold truncate">{device.name}</h3>
        <p className="text-sm text-muted-foreground">{device.brand} &middot; ${device.price}</p>
        <div className="flex flex-wrap gap-1 mt-1">
          {keySpecs.map((f) => {
            const val = device.featureValues[f.key]
            if (val === undefined || val === null) return null
            return (
              <Badge key={f.key} variant="secondary" className="text-xs">
                {String(val)}{f.unit ? ` ${f.unit}` : ''}
              </Badge>
            )
          })}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button onClick={onToggleBookmark} className="text-muted-foreground hover:text-primary transition-transform active:scale-125">
          {device.bookmarked
            ? <BookmarkCheck className="h-5 w-5 text-primary animate-bookmark-pop" />
            : <Bookmark className="h-5 w-5" />}
        </button>
        <Button
          variant={isCompareSelected ? 'secondary' : 'outline'}
          size="icon"
          className="h-9 w-9"
          onClick={onToggleCompare}
          disabled={!isCompareSelected && compareFull}
        >
          <GitCompareArrows className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
