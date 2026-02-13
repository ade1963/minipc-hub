import { Settings2, Sun, Wrench, Activity } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FeatureManagerPanel } from '@/components/settings/FeatureManagerPanel'
import { PreferencesPanel } from '@/components/settings/PreferencesPanel'
import { DeveloperPanel } from '@/components/settings/DeveloperPanel'
import { ActivityPanel } from '@/components/settings/ActivityPanel'

export function SettingsPage() {
  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-4 animate-page-in">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground">Configure features, preferences, and developer tools</p>
      </div>
      <Tabs defaultValue="features" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="features">
            <Settings2 className="h-4 w-4 mr-1.5 hidden sm:inline" />
            Features
          </TabsTrigger>
          <TabsTrigger value="preferences">
            <Sun className="h-4 w-4 mr-1.5 hidden sm:inline" />
            Preferences
          </TabsTrigger>
          <TabsTrigger value="developer">
            <Wrench className="h-4 w-4 mr-1.5 hidden sm:inline" />
            Developer
          </TabsTrigger>
          <TabsTrigger value="activity">
            <Activity className="h-4 w-4 mr-1.5 hidden sm:inline" />
            Activity
          </TabsTrigger>
        </TabsList>

        <TabsContent value="features"><FeatureManagerPanel /></TabsContent>
        <TabsContent value="preferences"><PreferencesPanel /></TabsContent>
        <TabsContent value="developer"><DeveloperPanel /></TabsContent>
        <TabsContent value="activity"><ActivityPanel /></TabsContent>
      </Tabs>
    </div>
  )
}
