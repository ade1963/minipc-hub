import { useNavigate } from 'react-router-dom'
import { GitCompareArrows, X, Eye, EyeOff, Monitor } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorState } from '@/components/shared/ErrorState'
import { SkeletonTable } from '@/components/shared/SkeletonCard'
import { useCompareStore } from '@/store/compare-store'
import { useDeviceStore } from '@/store/device-store'
import { useFeatureStore } from '@/store/feature-store'
import { useSimulatedQuery } from '@/hooks/use-simulated-query'
import { cn } from '@/lib/utils'
import { useState, useMemo } from 'react'
import type { FeatureValue } from '@/types'

// Higher-is-better feature keys
const HIGHER_BETTER = new Set(['ram', 'storage', 'cores', 'threads', 'cpu_speed', 'memory_speed'])
// Lower-is-better feature keys
const LOWER_BETTER = new Set(['tdp', 'power', 'weight', 'price'])

function parseNumeric(val: FeatureValue): number | null {
  if (val === null || val === undefined) return null
  const s = String(val).replace(/[^\d.]/g, '')
  const n = parseFloat(s)
  return isNaN(n) ? null : n
}

export function ComparePage() {
  const navigate = useNavigate()
  const selectedIds = useCompareStore((s) => s.selectedIds)
  const removeDevice = useCompareStore((s) => s.removeDevice)
  const clearAll = useCompareStore((s) => s.clearAll)
  const allDevices = useDeviceStore((s) => s.devices)
  const features = useFeatureStore((s) => s.features)
  const getFeaturesByGroup = useFeatureStore((s) => s.getFeaturesByGroup)
  const featuresByGroup = useMemo(() => getFeaturesByGroup(), [features])

  const [diffOnly, setDiffOnly] = useState(false)
  const [compactMode, setCompactMode] = useState(false)
  const [hiddenRows, setHiddenRows] = useState<Set<string>>(new Set())

  const { data: devices, isLoading, error, refetch } = useSimulatedQuery(
    () => selectedIds.map((id) => allDevices.find((d) => d.id === id)).filter(Boolean),
    [selectedIds, allDevices]
  )

  const toggleRowVisibility = (key: string) => {
    setHiddenRows((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const areValuesIdentical = (featureKey: string) => {
    if (!devices || devices.length < 2) return false
    const values = devices.map((d) => d!.featureValues[featureKey])
    return values.every((v) => String(v ?? '') === String(values[0] ?? ''))
  }

  const getDiffClass = useMemo(() => {
    if (!devices || devices.length < 2) return () => ''

    return (featureKey: string, deviceId: string): string => {
      const vals = devices.map((d) => ({
        id: d!.id,
        raw: d!.featureValues[featureKey],
        num: parseNumeric(d!.featureValues[featureKey]),
      }))

      const numericVals = vals.filter((v) => v.num !== null)
      if (numericVals.length < 2) return ''

      const isHigherBetter = HIGHER_BETTER.has(featureKey)
      const isLowerBetter = LOWER_BETTER.has(featureKey)
      if (!isHigherBetter && !isLowerBetter) return ''

      const nums = numericVals.map((v) => v.num!)
      const best = isHigherBetter ? Math.max(...nums) : Math.min(...nums)
      const worst = isHigherBetter ? Math.min(...nums) : Math.max(...nums)

      if (best === worst) return ''

      const current = vals.find((v) => v.id === deviceId)
      if (!current || current.num === null) return ''

      if (current.num === best) return 'bg-green-500/10 text-green-700 dark:text-green-400'
      if (current.num === worst) return 'bg-red-500/10 text-red-700 dark:text-red-400'
      return ''
    }
  }, [devices])

  if (selectedIds.length === 0) {
    return (
      <div className="p-4 md:p-6 max-w-5xl mx-auto">
        <EmptyState
          icon={GitCompareArrows}
          title="No devices to compare"
          description="Add up to 4 devices from the catalog to start comparing specifications side by side."
          action={<Button onClick={() => navigate('/')}>Browse Catalog</Button>}
        />
      </div>
    )
  }

  if (error) return <ErrorState message={error} onRetry={refetch} />

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-4 animate-page-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Compare Devices</h1>
          <p className="text-sm text-muted-foreground">{selectedIds.length} device{selectedIds.length > 1 ? 's' : ''} selected</p>
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Switch id="diff-mode" checked={diffOnly} onCheckedChange={setDiffOnly} />
            <Label htmlFor="diff-mode" className="text-sm">Differences only</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="compact-mode" checked={compactMode} onCheckedChange={setCompactMode} />
            <Label htmlFor="compact-mode" className="text-sm">Compact</Label>
          </div>
          <Button variant="ghost" size="sm" onClick={clearAll}>Clear all</Button>
        </div>
      </div>

      {isLoading ? (
        <SkeletonTable />
      ) : (
        <div className="overflow-x-auto rounded-lg border relative">
          {/* Swipe hint gradient for mobile */}
          <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-background/80 to-transparent pointer-events-none z-10 md:hidden" />
          <table className={cn("w-full", compactMode && "text-xs")}>
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="sticky left-0 z-10 bg-muted/50 text-left px-4 py-3 text-sm font-medium text-muted-foreground min-w-[160px]">
                  Specification
                </th>
                {devices?.map((device) => (
                  <th key={device!.id} className="px-4 py-3 text-left min-w-[180px]">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-8 w-8 rounded bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center cursor-pointer shrink-0 overflow-hidden"
                        onClick={() => navigate(`/device/${device!.id}`)}
                      >
                        {device!.image ? (
                          <img src={device!.image} alt={device!.name} className="h-full w-full object-contain" />
                        ) : (
                          <Monitor className="h-4 w-4 text-muted-foreground/50" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate">{device!.name}</div>
                        <div className="text-xs text-muted-foreground">${device!.price}</div>
                      </div>
                      <Button variant="ghost" size="icon" className="h-6 w-6 ml-auto shrink-0" onClick={() => removeDevice(device!.id)}>
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries(featuresByGroup).map(([group, groupFeatures]) => {
                const visibleFeatures = groupFeatures.filter((f) => {
                  if (hiddenRows.has(f.key)) return false
                  if (diffOnly && areValuesIdentical(f.key)) return false
                  return true
                })
                if (visibleFeatures.length === 0 && diffOnly) return null
                return (
                  <TooltipProvider key={group}>
                    <tr className="bg-muted/30">
                      <td
                        colSpan={(devices?.length ?? 0) + 1}
                        className="sticky left-0 px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                      >
                        {group}
                      </td>
                    </tr>
                    {visibleFeatures.map((f) => (
                      <tr key={f.key} className="border-b hover:bg-accent/50 transition-colors group/row">
                        <td className="sticky left-0 z-10 bg-background group-hover/row:bg-accent/50 transition-colors px-4 py-2.5 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="cursor-help">{f.label}</span>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>{f.label} ({f.type}){f.unit ? ` \u2014 measured in ${f.unit}` : ''}</p>
                              </TooltipContent>
                            </Tooltip>
                            <button
                              onClick={() => toggleRowVisibility(f.key)}
                              className="opacity-0 group-hover/row:opacity-100 text-muted-foreground hover:text-foreground transition-opacity"
                            >
                              <EyeOff className="h-3 w-3" />
                            </button>
                          </div>
                        </td>
                        {devices?.map((device) => {
                          const val = device!.featureValues[f.key]
                          const diffClass = diffOnly ? getDiffClass(f.key, device!.id) : getDiffClass(f.key, device!.id)
                          return (
                            <td key={device!.id} className={cn(
                              "px-4 py-2.5 text-sm font-medium transition-colors",
                              diffClass,
                              diffClass && 'border-l-2 border-l-current/20'
                            )}>
                              {val === undefined || val === null
                                ? <span className="text-muted-foreground/40">&mdash;</span>
                                : typeof val === 'boolean'
                                ? val ? 'Yes' : 'No'
                                : `${val}${f.unit ? ` ${f.unit}` : ''}`}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </TooltipProvider>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {hiddenRows.size > 0 && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{hiddenRows.size} row(s) hidden</span>
          <Button variant="ghost" size="sm" onClick={() => setHiddenRows(new Set())}>
            <Eye className="h-4 w-4 mr-1" />
            Show all
          </Button>
        </div>
      )}
    </div>
  )
}
