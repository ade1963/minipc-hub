import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Monitor, GitCompareArrows, Check, Edit, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ErrorState } from '@/components/shared/ErrorState'
import { SkeletonCard } from '@/components/shared/SkeletonCard'
import { DeviceEditDrawer } from '@/components/devices/DeviceEditDrawer'
import { useDeviceStore } from '@/store/device-store'
import { useFeatureStore } from '@/store/feature-store'
import { useCompareStore } from '@/store/compare-store'
import { useThemeStore } from '@/store/theme-store'
import { useUserStore } from '@/store/user-store'
import { useSimulatedQuery } from '@/hooks/use-simulated-query'
import { useState, useMemo } from 'react'

export function DevicePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const getDevice = useDeviceStore((s) => s.getDevice)
  const features = useFeatureStore((s) => s.features)
  const getFeaturesByGroup = useFeatureStore((s) => s.getFeaturesByGroup)
  const { addDevice, removeDevice, isSelected, isFull } = useCompareStore()
  const themes = useThemeStore((s) => s.themes)
  const currentUserId = useUserStore((s) => s.currentUserId)
  const users = useUserStore((s) => s.users)
  const isAdmin = users.find((u) => u.id === currentUserId)?.role === 'admin'
  const [editDrawerOpen, setEditDrawerOpen] = useState(false)

  const { data: device, isLoading, error, refetch } = useSimulatedQuery(
    () => getDevice(id!), [id]
  )

  const featuresByGroup = useMemo(() => getFeaturesByGroup(), [features])

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 max-w-4xl mx-auto">
        <SkeletonCard />
      </div>
    )
  }

  if (error) return <ErrorState message={error} onRetry={refetch} />
  if (!device) return <ErrorState message="Device not found" onRetry={() => navigate('/')} />

  const compareSelected = isSelected(device.id)
  const relatedThreads = themes.filter(
    (t) => t.title.toLowerCase().includes(device.brand.toLowerCase()) || t.title.toLowerCase().includes(device.name.toLowerCase())
  )

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6 animate-page-in">
      {/* Sticky hero header */}
      <div className="sticky top-14 z-10 bg-background/95 backdrop-blur -mx-4 md:-mx-6 px-4 md:px-6 py-3 border-b">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold truncate">{device.name}</h1>
            <p className="text-sm text-muted-foreground">{device.brand} &middot; ${device.price}</p>
          </div>
          <div className="flex gap-2 shrink-0">
            {isAdmin && (
              <Button variant="outline" size="sm" onClick={() => setEditDrawerOpen(true)}>
                <Edit className="h-4 w-4 mr-1" />
                Edit
              </Button>
            )}
            <Button
              variant={compareSelected ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => compareSelected ? removeDevice(device.id) : addDevice(device.id)}
              disabled={!compareSelected && isFull()}
            >
              <GitCompareArrows className="h-4 w-4 mr-1" />
              {compareSelected ? 'Remove' : 'Compare'}
            </Button>
          </div>
        </div>
      </div>

      <div className="rounded-lg bg-gradient-to-br from-muted to-muted/30 h-48 md:h-64 flex items-center justify-center overflow-hidden">
        {device.image ? (
          <img src={device.image} alt={device.name} className="h-full w-full object-contain p-4" />
        ) : (
          <Monitor className="h-24 w-24 text-muted-foreground/30" />
        )}
      </div>

      <p className="text-muted-foreground">{device.description}</p>

      <div className="space-y-6">
        {Object.entries(featuresByGroup).map(([group, groupFeatures]) => (
          <div key={group}>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">{group}</h2>
            <div className="rounded-lg border bg-card divide-y">
              {groupFeatures.map((f) => {
                const val = device.featureValues[f.key]
                return (
                  <div key={f.key} className="flex items-center justify-between px-4 py-3">
                    <span className="text-sm text-muted-foreground">{f.label}</span>
                    <span className="text-sm font-medium text-right">
                      {val === undefined || val === null
                        ? <span className="text-muted-foreground/50">&mdash;</span>
                        : typeof val === 'boolean'
                        ? (val ? <Check className="h-4 w-4 text-green-500" /> : '\u2014')
                        : `${val}${f.unit ? ` ${f.unit}` : ''}`}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {relatedThreads.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Related Discussions</h2>
          <div className="space-y-2">
            {relatedThreads.map((t) => (
              <Link
                key={t.id}
                to={`/themes/${t.id}`}
                className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent transition-colors"
              >
                <MessageSquare className="h-5 w-5 text-muted-foreground shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{t.title}</p>
                  <p className="text-xs text-muted-foreground">{t.messageCount} messages</p>
                </div>
                <div className="flex gap-1">
                  {t.tags.slice(0, 2).map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {device && (
        <DeviceEditDrawer
          open={editDrawerOpen}
          onOpenChange={setEditDrawerOpen}
          device={device}
          features={features}
        />
      )}
    </div>
  )
}
