import { Sun, Moon, Maximize2, Minimize2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { useUIStore } from '@/store/ui-store'

export function PreferencesPanel() {
  const theme = useUIStore((s) => s.theme)
  const density = useUIStore((s) => s.density)
  const animationsEnabled = useUIStore((s) => s.animationsEnabled)
  const setTheme = useUIStore((s) => s.setTheme)
  const setDensity = useUIStore((s) => s.setDensity)
  const setAnimationsEnabled = useUIStore((s) => s.setAnimationsEnabled)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Label className="text-base">Theme</Label>
          <p className="text-sm text-muted-foreground">Switch between light and dark mode</p>
        </div>
        <div className="flex border rounded-md">
          <Button
            variant={theme === 'light' ? 'secondary' : 'ghost'}
            size="sm" className="rounded-r-none"
            onClick={() => setTheme('light')}
          >
            <Sun className="h-4 w-4 mr-1" />
            Light
          </Button>
          <Button
            variant={theme === 'dark' ? 'secondary' : 'ghost'}
            size="sm" className="rounded-l-none"
            onClick={() => setTheme('dark')}
          >
            <Moon className="h-4 w-4 mr-1" />
            Dark
          </Button>
        </div>
      </div>

      <Separator />

      <div className="flex items-center justify-between">
        <div>
          <Label className="text-base">Density</Label>
          <p className="text-sm text-muted-foreground">Adjust the spacing of UI elements</p>
        </div>
        <div className="flex border rounded-md">
          <Button
            variant={density === 'comfortable' ? 'secondary' : 'ghost'}
            size="sm" className="rounded-r-none"
            onClick={() => setDensity('comfortable')}
          >
            <Maximize2 className="h-4 w-4 mr-1" />
            Comfortable
          </Button>
          <Button
            variant={density === 'compact' ? 'secondary' : 'ghost'}
            size="sm" className="rounded-l-none"
            onClick={() => setDensity('compact')}
          >
            <Minimize2 className="h-4 w-4 mr-1" />
            Compact
          </Button>
        </div>
      </div>

      <Separator />

      <div className="flex items-center justify-between">
        <div>
          <Label className="text-base">Animations</Label>
          <p className="text-sm text-muted-foreground">Enable or disable UI animations</p>
        </div>
        <Switch checked={animationsEnabled} onCheckedChange={setAnimationsEnabled} />
      </div>
    </div>
  )
}
