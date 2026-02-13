import { useLocation, useNavigate } from 'react-router-dom'
import { LayoutGrid, GitCompareArrows, MessageSquare, Settings, Info } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useCompareStore } from '@/store/compare-store'
import { cn } from '@/lib/utils'

const items = [
  { path: '/', icon: LayoutGrid, label: 'Catalog' },
  { path: '/compare', icon: GitCompareArrows, label: 'Compare' },
  { path: '/themes', icon: MessageSquare, label: 'Themes' },
  { path: '/settings', icon: Settings, label: 'Settings' },
  { path: '/about', icon: Info, label: 'About' },
]

export function BottomNav() {
  const location = useLocation()
  const navigate = useNavigate()
  const compareCount = useCompareStore((s) => s.selectedIds.length)

  const activeIndex = items.findIndex((item) =>
    item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path)
  )

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t bg-background md:hidden">
      <div className="flex items-center justify-around h-16 relative">
        {/* Sliding active pill indicator */}
        <div
          className="absolute top-1 h-1 w-12 bg-primary rounded-full transition-all duration-300"
          style={{ left: `calc(${activeIndex * 20}% + 10% - 24px)` }}
        />

        {items.map((item) => {
          const isActive = item.path === '/'
            ? location.pathname === '/'
            : location.pathname.startsWith(item.path)
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                'flex flex-col items-center gap-1 px-3 py-2 text-xs transition-colors relative',
                isActive ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <item.icon className={cn('h-5 w-5 transition-transform', isActive && 'scale-110')} />
              {item.label === 'Compare' && compareCount > 0 && (
                <Badge className="absolute -top-0.5 right-0.5 h-4 w-4 rounded-full p-0 flex items-center justify-center text-[9px]">
                  {compareCount}
                </Badge>
              )}
              <span>{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
