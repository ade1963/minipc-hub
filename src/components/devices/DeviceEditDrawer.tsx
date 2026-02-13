import { useState, useEffect } from 'react'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { useDeviceStore } from '@/store/device-store'
import { toast } from '@/hooks/use-toast'
import type { Device, DynamicFeature } from '@/types'

interface DeviceEditDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  device: Device
  features: DynamicFeature[]
}

export function DeviceEditDrawer({ open, onOpenChange, device, features }: DeviceEditDrawerProps) {
  const updateDeviceFeature = useDeviceStore((s) => s.updateDeviceFeature)
  const updateDevice = useDeviceStore((s) => s.updateDevice)
  // Read live device from store so feature edits are reflected immediately
  const liveDevice = useDeviceStore((s) => s.devices.find((d) => d.id === device.id)) ?? device

  const [form, setForm] = useState({ name: '', brand: '', price: '', description: '' })

  useEffect(() => {
    if (open && device) {
      setForm({
        name: device.name,
        brand: device.brand,
        price: String(device.price),
        description: device.description,
      })
    }
  }, [open, device])

  const handleSaveBasicInfo = () => {
    const price = Number(form.price)
    if (!form.name.trim() || !form.brand.trim() || price <= 0) return
    updateDevice(device.id, {
      name: form.name.trim(),
      brand: form.brand.trim(),
      price,
      description: form.description.trim(),
    })
    toast({ title: 'Device updated', description: 'Basic info has been saved.' })
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Edit Features</SheetTitle>
          <SheetDescription>Update feature values for {device.name}</SheetDescription>
        </SheetHeader>
        <div className="mt-4 space-y-4">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Basic Info</h3>
            <div className="space-y-1.5">
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Brand</Label>
              <Input value={form.brand} onChange={(e) => setForm(f => ({ ...f, brand: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Price ($)</Label>
              <Input type="number" value={form.price} onChange={(e) => setForm(f => ({ ...f, price: e.target.value }))} min="0" step="1" />
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))} className="min-h-[60px]" />
            </div>
            <Button size="sm" onClick={handleSaveBasicInfo}>Save Basic Info</Button>
          </div>

          <Separator />

          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Feature Values</h3>
          {features.map((f) => {
            const val = liveDevice.featureValues[f.key]
            return (
              <div key={f.key} className="space-y-1.5">
                <Label>{f.label}</Label>
                {f.type === 'select' && f.options ? (
                  <Select
                    value={val !== undefined && val !== null ? String(val) : ''}
                    onValueChange={(v) => updateDeviceFeature(device.id, f.key, v)}
                  >
                    <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                    <SelectContent>
                      {f.options.map((opt) => (
                        <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : f.type === 'boolean' ? (
                  <Switch
                    checked={!!val}
                    onCheckedChange={(checked) => updateDeviceFeature(device.id, f.key, checked)}
                  />
                ) : f.type === 'number' ? (
                  <Input
                    type="number"
                    value={val !== undefined && val !== null ? String(val) : ''}
                    onChange={(e) => updateDeviceFeature(device.id, f.key, e.target.value ? Number(e.target.value) : null)}
                  />
                ) : (
                  <Input
                    value={val !== undefined && val !== null ? String(val) : ''}
                    onChange={(e) => updateDeviceFeature(device.id, f.key, e.target.value || null)}
                  />
                )}
              </div>
            )
          })}
        </div>
      </SheetContent>
    </Sheet>
  )
}
