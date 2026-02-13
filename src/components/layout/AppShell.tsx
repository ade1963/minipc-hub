import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { TopNav } from './TopNav'
import { BottomNav } from './BottomNav'
import { CompareTray } from './CompareTray'
import { Toaster } from '@/components/ui/toaster'
import { useUIStore } from '@/store/ui-store'
import { cn } from '@/lib/utils'

export function AppShell() {
  const density = useUIStore((s) => s.density)
  const animationsEnabled = useUIStore((s) => s.animationsEnabled)

  useEffect(() => {
    document.documentElement.classList.toggle('no-animations', !animationsEnabled)
  }, [animationsEnabled])

  useEffect(() => {
    document.documentElement.dataset.density = density
  }, [density])

  return (
    <div className={cn('min-h-screen bg-background transition-colors duration-300', density === 'compact' && 'text-sm')}>
      {/* Accent gradient bar */}
      <div className="h-0.5 bg-gradient-to-r from-primary via-primary/60 to-primary/20 fixed top-0 left-0 right-0 z-50" />
      <TopNav />
      <main className={cn('pb-20 md:pb-4', density === 'compact' ? 'pt-0.5' : '')}>
        <Outlet />
      </main>
      <CompareTray />
      <BottomNav />
      <Toaster />
    </div>
  )
}
