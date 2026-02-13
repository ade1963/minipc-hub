import { useNavigate } from 'react-router-dom'
import { X, GitCompareArrows } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCompareStore } from '@/store/compare-store'
import { useDeviceStore } from '@/store/device-store'

export function CompareTray() {
  const navigate = useNavigate()
  const selectedIds = useCompareStore((s) => s.selectedIds)
  const removeDevice = useCompareStore((s) => s.removeDevice)
  const clearAll = useCompareStore((s) => s.clearAll)
  const devices = useDeviceStore((s) => s.devices)

  if (selectedIds.length === 0) return null

  const selectedDevices = selectedIds
    .map((id) => devices.find((d) => d.id === id))
    .filter(Boolean)

  return (
    <div className="fixed bottom-16 md:bottom-4 left-4 right-4 z-30 bg-card border rounded-lg shadow-lg p-3 md:max-w-xl md:mx-auto">
      <div className="flex items-center gap-3">
        <div className="flex-1 flex items-center gap-2 overflow-x-auto">
          {selectedDevices.map((device) => (
            <div
              key={device!.id}
              className="flex items-center gap-1.5 bg-muted rounded-md px-2 py-1 text-sm shrink-0"
            >
              <span className="truncate max-w-[100px]">{device!.name}</span>
              <button
                onClick={() => removeDevice(device!.id)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="ghost" size="sm" onClick={clearAll}>
            Clear
          </Button>
          <Button
            size="sm"
            onClick={() => navigate('/compare')}
            disabled={selectedIds.length < 2}
          >
            <GitCompareArrows className="h-4 w-4 mr-1" />
            Compare ({selectedIds.length})
          </Button>
        </div>
      </div>
    </div>
  )
}
