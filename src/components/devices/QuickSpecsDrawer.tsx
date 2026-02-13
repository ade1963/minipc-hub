import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import type { Device, DynamicFeature } from '@/types'

interface QuickSpecsDrawerProps {
  device: Device | null
  features: DynamicFeature[]
  onClose: () => void
}

export function QuickSpecsDrawer({ device, features, onClose }: QuickSpecsDrawerProps) {
  return (
    <Sheet open={!!device} onOpenChange={() => onClose()}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{device?.name}</SheetTitle>
          <SheetDescription>Quick specifications overview</SheetDescription>
        </SheetHeader>
        {device && (
          <div className="mt-4 space-y-3">
            {features.map((f) => {
              const val = device.featureValues[f.key]
              if (val === undefined || val === null) return null
              return (
                <div key={f.key} className="flex justify-between text-sm py-1.5 border-b last:border-b-0">
                  <span className="text-muted-foreground">{f.label}</span>
                  <span className="font-medium text-right">
                    {typeof val === 'boolean' ? (val ? 'Yes' : 'No') : String(val)}
                    {f.unit ? ` ${f.unit}` : ''}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
