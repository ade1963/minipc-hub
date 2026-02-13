import { HashRouter, Routes, Route } from 'react-router-dom'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AppShell } from '@/components/layout/AppShell'
import { CatalogPage } from '@/pages/CatalogPage'
import { DevicePage } from '@/pages/DevicePage'
import { ComparePage } from '@/pages/ComparePage'
import { ThemesPage } from '@/pages/ThemesPage'
import { ThreadPage } from '@/pages/ThreadPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { AboutPage } from '@/pages/AboutPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

export default function App() {
  return (
    <HashRouter>
      <TooltipProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<CatalogPage />} />
            <Route path="/device/:id" element={<DevicePage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/themes" element={<ThemesPage />} />
            <Route path="/themes/:id" element={<ThreadPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </TooltipProvider>
    </HashRouter>
  )
}
