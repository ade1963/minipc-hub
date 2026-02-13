import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import { useDeviceStore } from '@/store/device-store'
import { toast } from '@/hooks/use-toast'

interface AddDeviceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddDeviceDialog({ open, onOpenChange }: AddDeviceDialogProps) {
  const addNewDevice = useDeviceStore((s) => s.addDevice)

  const [name, setName] = useState('')
  const [brand, setBrand] = useState('')
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState<string | null>(null)

  const resetForm = () => {
    setName('')
    setBrand('')
    setPrice('')
    setDescription('')
    setError(null)
  }

  const handleOpenChange = (next: boolean) => {
    if (next) resetForm()
    onOpenChange(next)
  }

  const handleAdd = () => {
    if (!name.trim()) { setError('Name is required'); return }
    if (!brand.trim()) { setError('Brand is required'); return }
    const p = Number(price)
    if (!price || p <= 0) { setError('Price must be greater than 0'); return }

    addNewDevice({
      id: crypto.randomUUID(),
      name: name.trim(),
      brand: brand.trim(),
      price: p,
      description: description.trim(),
      image: '',
      featureValues: {},
      createdAt: new Date().toISOString(),
    })

    onOpenChange(false)
    toast({ title: 'Device added', description: `"${name.trim()}" has been created.` })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Device</DialogTitle>
          <DialogDescription>Add a new mini PC to the catalog.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {error && (
            <div className="text-sm text-destructive bg-destructive/10 rounded p-2">{error}</div>
          )}
          <div className="space-y-1.5">
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Beelink SER7" />
          </div>
          <div className="space-y-1.5">
            <Label>Brand</Label>
            <Input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="e.g. Beelink" />
          </div>
          <div className="space-y-1.5">
            <Label>Price ($)</Label>
            <Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. 399" min="0" step="1" />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief description of the device..." className="min-h-[80px]" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleAdd}>Add Device</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
