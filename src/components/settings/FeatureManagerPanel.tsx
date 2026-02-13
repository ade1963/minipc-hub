import { useState } from 'react'
import { Plus, Edit, Trash2, Settings2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { EmptyState } from '@/components/shared/EmptyState'
import { useFeatureStore } from '@/store/feature-store'
import { useUserStore } from '@/store/user-store'
import type { DynamicFeature, FeatureType } from '@/types'

const featureTypes: { value: FeatureType; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'select', label: 'Select' },
  { value: 'boolean', label: 'Boolean' },
]

export function FeatureManagerPanel() {
  const features = useFeatureStore((s) => s.features)
  const addFeature = useFeatureStore((s) => s.addFeature)
  const updateFeature = useFeatureStore((s) => s.updateFeature)
  const deleteFeature = useFeatureStore((s) => s.deleteFeature)
  const currentUserId = useUserStore((s) => s.currentUserId)
  const users = useUserStore((s) => s.users)
  const isAdmin = users.find((u) => u.id === currentUserId)?.role === 'admin'
  const groups = [...new Set(features.map((f) => f.group))]

  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [editingFeature, setEditingFeature] = useState<DynamicFeature | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const [formKey, setFormKey] = useState('')
  const [formLabel, setFormLabel] = useState('')
  const [formType, setFormType] = useState<FeatureType>('text')
  const [formGroup, setFormGroup] = useState('')
  const [formUnit, setFormUnit] = useState('')
  const [formOptions, setFormOptions] = useState('')

  const openAddDialog = () => {
    setEditingFeature(null)
    setFormKey(''); setFormLabel(''); setFormType('text')
    setFormGroup(''); setFormUnit(''); setFormOptions('')
    setFormError(null)
    setEditDialogOpen(true)
  }

  const openEditDialog = (f: DynamicFeature) => {
    setEditingFeature(f)
    setFormKey(f.key); setFormLabel(f.label); setFormType(f.type)
    setFormGroup(f.group); setFormUnit(f.unit ?? ''); setFormOptions(f.options?.join(', ') ?? '')
    setFormError(null)
    setEditDialogOpen(true)
  }

  const handleSave = () => {
    const feature: DynamicFeature = {
      key: formKey.trim().toLowerCase().replace(/\s+/g, '_'),
      label: formLabel.trim(),
      type: formType,
      group: formGroup.trim() || 'General',
      unit: formUnit.trim() || undefined,
      options: formType === 'select' ? formOptions.split(',').map((o) => o.trim()).filter(Boolean) : undefined,
    }

    const error = editingFeature ? updateFeature(editingFeature.key, feature) : addFeature(feature)
    if (error) { setFormError(error); return }
    setEditDialogOpen(false)
  }

  const handleDelete = () => {
    if (editingFeature) deleteFeature(editingFeature.key)
    setDeleteDialogOpen(false)
    setEditingFeature(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{features.length} features defined</p>
        {isAdmin && (
          <Button size="sm" onClick={openAddDialog}>
            <Plus className="h-4 w-4 mr-1" />
            Add Feature
          </Button>
        )}
      </div>

      {features.length === 0 ? (
        <EmptyState
          icon={Settings2}
          title="No features defined"
          description="Add dynamic features to start building device specifications."
          action={isAdmin ? <Button onClick={openAddDialog}><Plus className="h-4 w-4 mr-1" />Add Feature</Button> : undefined}
        />
      ) : (
        <div className="rounded-lg border divide-y">
          {features.map((f) => (
            <div key={f.key} className="flex items-center gap-3 px-4 py-3 hover:bg-accent/50 transition-colors">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{f.label}</span>
                  <Badge variant="outline" className="text-[10px]">{f.type}</Badge>
                  <Badge variant="secondary" className="text-[10px]">{f.group}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Key: <code className="bg-muted px-1 rounded">{f.key}</code>
                  {f.unit && <> &middot; Unit: {f.unit}</>}
                  {f.options && <> &middot; Options: {f.options.join(', ')}</>}
                </p>
              </div>
              {isAdmin && (
                <div className="flex gap-1 shrink-0">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(f)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost" size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => { setEditingFeature(f); setDeleteDialogOpen(true) }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingFeature ? 'Edit Feature' : 'Add Feature'}</DialogTitle>
            <DialogDescription>
              {editingFeature ? 'Modify the feature definition.' : 'Define a new dynamic feature for devices.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {formError && <div className="text-sm text-destructive bg-destructive/10 rounded p-2">{formError}</div>}
            <div className="space-y-1.5">
              <Label>Key</Label>
              <Input value={formKey} onChange={(e) => setFormKey(e.target.value)} placeholder="e.g. cpu_speed" disabled={!!editingFeature} />
            </div>
            <div className="space-y-1.5">
              <Label>Label</Label>
              <Input value={formLabel} onChange={(e) => setFormLabel(e.target.value)} placeholder="e.g. CPU Speed" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select value={formType} onValueChange={(v) => setFormType(v as FeatureType)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {featureTypes.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Group</Label>
                <Input value={formGroup} onChange={(e) => setFormGroup(e.target.value)} placeholder="e.g. Processing" list="groups" />
                <datalist id="groups">
                  {groups.map((g) => <option key={g} value={g} />)}
                </datalist>
              </div>
            </div>
            {formType === 'number' && (
              <div className="space-y-1.5">
                <Label>Unit (optional)</Label>
                <Input value={formUnit} onChange={(e) => setFormUnit(e.target.value)} placeholder="e.g. GHz, W, GB" />
              </div>
            )}
            {formType === 'select' && (
              <div className="space-y-1.5">
                <Label>Options (comma separated)</Label>
                <Input value={formOptions} onChange={(e) => setFormOptions(e.target.value)} placeholder="e.g. 8GB, 16GB, 32GB" />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editingFeature ? 'Save Changes' : 'Add Feature'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Feature</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{editingFeature?.label}"? This will remove it from all devices and the comparison table.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
