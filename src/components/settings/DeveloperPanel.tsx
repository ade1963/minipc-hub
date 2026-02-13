import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { Separator } from '@/components/ui/separator'
import { useUIStore } from '@/store/ui-store'

export function DeveloperPanel() {
  const simulatedLatency = useUIStore((s) => s.simulatedLatency)
  const simulateErrors = useUIStore((s) => s.simulateErrors)
  const setSimulatedLatency = useUIStore((s) => s.setSimulatedLatency)
  const setSimulateErrors = useUIStore((s) => s.setSimulateErrors)
  const resetSession = useUIStore((s) => s.resetSession)

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div>
          <Label className="text-base">Simulated Latency</Label>
          <p className="text-sm text-muted-foreground">Adjust the artificial delay for data loading ({simulatedLatency}ms)</p>
        </div>
        <Slider
          value={[simulatedLatency]}
          onValueChange={([v]) => setSimulatedLatency(v)}
          min={0} max={2000} step={50}
          className="max-w-md"
        />
      </div>

      <Separator />

      <div className="flex items-center justify-between">
        <div>
          <Label className="text-base">Simulate Errors</Label>
          <p className="text-sm text-muted-foreground">Randomly fail 30% of data loads to test error states</p>
        </div>
        <Switch checked={simulateErrors} onCheckedChange={setSimulateErrors} />
      </div>

      <Separator />

      <div className="flex items-center justify-between">
        <div>
          <Label className="text-base">Reset Session</Label>
          <p className="text-sm text-muted-foreground">Clear all data and start fresh</p>
        </div>
        <Button variant="destructive" size="sm" onClick={resetSession}>
          <RotateCcw className="h-4 w-4 mr-1" />
          Reset
        </Button>
      </div>
    </div>
  )
}
