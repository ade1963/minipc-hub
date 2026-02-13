import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { LayoutGrid, List, SlidersHorizontal, X, Check, ChevronDown, Monitor, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorState } from '@/components/shared/ErrorState'
import { SkeletonCard, SkeletonList } from '@/components/shared/SkeletonCard'
import { DeviceCard } from '@/components/devices/DeviceCard'
import { AddDeviceDialog } from '@/components/devices/AddDeviceDialog'
import { QuickSpecsDrawer } from '@/components/devices/QuickSpecsDrawer'
import { useDeviceStore } from '@/store/device-store'
import { useFeatureStore } from '@/store/feature-store'
import { useCompareStore } from '@/store/compare-store'
import { useUserStore } from '@/store/user-store'
import { useSimulatedQuery } from '@/hooks/use-simulated-query'
import { cn } from '@/lib/utils'
import type { Device, ViewMode } from '@/types'

type SortOption = 'name' | 'price-asc' | 'price-desc' | 'ram' | 'date'

const sortLabels: Record<SortOption, string> = {
  'name': 'Name (A-Z)',
  'price-asc': 'Price (Low to High)',
  'price-desc': 'Price (High to Low)',
  'ram': 'RAM',
  'date': 'Newest First',
}

const KNOWN_CPU_BRANDS = ['AMD', 'Intel', 'Qualcomm', 'Apple', 'MediaTek']

export function CatalogPage() {
  const navigate = useNavigate()
  const allDevices = useDeviceStore((s) => s.devices)
  const features = useFeatureStore((s) => s.features)
  const toggleBookmark = useDeviceStore((s) => s.toggleBookmark)
  const { addDevice, removeDevice, isSelected, isFull } = useCompareStore()
  const currentUserId = useUserStore((s) => s.currentUserId)
  const users = useUserStore((s) => s.users)
  const isAdmin = users.find((u) => u.id === currentUserId)?.role === 'admin'

  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [sort, setSort] = useState<SortOption>('name')
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<Record<string, string>>({})
  const [drawerDevice, setDrawerDevice] = useState<Device | null>(null)
  const [addDialogOpen, setAddDialogOpen] = useState(false)

  const { data: devices, isLoading, error, refetch } = useSimulatedQuery(
    () => allDevices, [allDevices]
  )

  const filtered = useMemo(() => {
    if (!devices) return []
    let result = [...devices]

    if (search) {
      const q = search.toLowerCase()
      result = result.filter(
        (d) => d.name.toLowerCase().includes(q) || d.brand.toLowerCase().includes(q)
      )
    }

    // CPU brand filter
    const cpuBrandFilter = filters['_cpuBrand']
    if (cpuBrandFilter) {
      result = result.filter((d) => {
        const cpu = String(d.featureValues.cpu ?? '').toLowerCase()
        return cpu.includes(cpuBrandFilter.toLowerCase())
      })
    }

    Object.entries(filters).forEach(([key, value]) => {
      if (key === '_cpuBrand') return
      result = result.filter((d) => {
        const fv = d.featureValues[key]
        return fv !== undefined && String(fv) === value
      })
    })

    switch (sort) {
      case 'name': result.sort((a, b) => a.name.localeCompare(b.name)); break
      case 'price-asc': result.sort((a, b) => a.price - b.price); break
      case 'price-desc': result.sort((a, b) => b.price - a.price); break
      case 'ram': result.sort((a, b) => String(b.featureValues.ram ?? '').localeCompare(String(a.featureValues.ram ?? ''))); break
      case 'date': result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); break
    }

    return result
  }, [devices, search, sort, filters])

  const cpuBrands = useMemo(() => {
    if (!devices) return []
    const cpus = devices.map((d) => String(d.featureValues.cpu ?? ''))
    const found = new Set<string>()
    cpus.forEach((cpu) => {
      const brand = KNOWN_CPU_BRANDS.find((b) => cpu.toLowerCase().includes(b.toLowerCase()))
      if (brand) found.add(brand)
    })
    return [...found]
  }, [devices])

  const ramOptions = useMemo(() => {
    const f = features.find((f) => f.key === 'ram')
    return f?.options ?? []
  }, [features])

  const activeFilterCount = Object.keys(filters).length + (search ? 1 : 0)

  const toggleFilter = (key: string, value: string) => {
    setFilters((prev) => {
      if (prev[key] === value) {
        const next = { ...prev }
        delete next[key]
        return next
      }
      return { ...prev, [key]: value }
    })
  }

  const clearFilters = () => { setFilters({}); setSearch('') }

  if (error) return <ErrorState message={error} onRetry={refetch} />

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-4 animate-page-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Device Catalog</h1>
          <p className="text-sm text-muted-foreground">Browse and compare mini PCs</p>
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <Button size="sm" onClick={() => setAddDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-1" />
              Add Device
            </Button>
          )}
          <div className="relative flex-1 sm:w-64">
            <Input
              placeholder="Search devices..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9"
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <SlidersHorizontal className="h-4 w-4 mr-1" />
                Sort
                <ChevronDown className="h-3 w-3 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {(Object.entries(sortLabels) as [SortOption, string][]).map(([key, label]) => (
                <DropdownMenuItem key={key} onClick={() => setSort(key)}>
                  {sort === key && <Check className="h-4 w-4 mr-2" />}
                  <span className={sort !== key ? 'ml-6' : ''}>{label}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <div className="flex border rounded-md">
            <Button variant={viewMode === 'grid' ? 'secondary' : 'ghost'} size="icon" className="h-9 w-9 rounded-r-none" onClick={() => setViewMode('grid')}>
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button variant={viewMode === 'list' ? 'secondary' : 'ghost'} size="icon" className="h-9 w-9 rounded-l-none" onClick={() => setViewMode('list')}>
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Filter chips */}
      <div className="flex flex-wrap gap-2 items-center">
        {cpuBrands.map((brand) => (
          <Badge
            key={brand}
            variant={filters['_cpuBrand'] === brand ? 'default' : 'outline'}
            className="cursor-pointer transition-all duration-150 hover:scale-105"
            onClick={() => toggleFilter('_cpuBrand', brand)}
          >
            {brand}
          </Badge>
        ))}
        {ramOptions.map((opt) => (
          <Badge
            key={opt}
            variant={filters['ram'] === opt ? 'default' : 'outline'}
            className="cursor-pointer transition-all duration-150 hover:scale-105"
            onClick={() => toggleFilter('ram', opt)}
          >
            {opt}
          </Badge>
        ))}
        {activeFilterCount > 0 && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="h-6 text-xs">
            <X className="h-3 w-3 mr-1" />
            Clear all
          </Button>
        )}
      </div>

      {/* Device grid/list */}
      {isLoading ? (
        <div className={cn(
          viewMode === 'grid'
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
            : 'space-y-3'
        )}>
          {Array.from({ length: 4 }).map((_, i) =>
            viewMode === 'grid' ? <SkeletonCard key={i} /> : <SkeletonList key={i} />
          )}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Monitor}
          title="No devices found"
          description="Try adjusting your filters or search query."
          action={activeFilterCount > 0 ? <Button variant="outline" onClick={clearFilters}>Clear filters</Button> : undefined}
        />
      ) : (
        <div className={cn(
          viewMode === 'grid'
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
            : 'space-y-3'
        )}>
          {filtered.map((device) => (
            <DeviceCard
              key={device.id}
              variant={viewMode}
              device={device}
              isCompareSelected={isSelected(device.id)}
              compareFull={isFull()}
              onToggleCompare={() => isSelected(device.id) ? removeDevice(device.id) : addDevice(device.id)}
              onToggleBookmark={() => toggleBookmark(device.id)}
              onViewSpecs={viewMode === 'grid' ? () => setDrawerDevice(device) : undefined}
              onNavigate={() => navigate(`/device/${device.id}`)}
              features={features}
            />
          ))}
        </div>
      )}

      <QuickSpecsDrawer device={drawerDevice} features={features} onClose={() => setDrawerDevice(null)} />
      <AddDeviceDialog open={addDialogOpen} onOpenChange={setAddDialogOpen} />
    </div>
  )
}
