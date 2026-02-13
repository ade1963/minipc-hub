import { useState, useRef, useEffect, useMemo } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Monitor, Search, GitCompareArrows, Shield, User, LogOut, LayoutGrid, MessageSquare, Settings, Info, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useUserStore } from '@/store/user-store'
import { useCompareStore } from '@/store/compare-store'
import { useUIStore } from '@/store/ui-store'
import { useDeviceStore } from '@/store/device-store'
import { useThemeStore } from '@/store/theme-store'
import { cn } from '@/lib/utils'

const navLinks = [
  { path: '/', label: 'Catalog', icon: LayoutGrid },
  { path: '/themes', label: 'Themes', icon: MessageSquare },
  { path: '/settings', label: 'Settings', icon: Settings },
  { path: '/about', label: 'About', icon: Info },
]

export function TopNav() {
  const navigate = useNavigate()
  const location = useLocation()
  const users = useUserStore((s) => s.users)
  const currentUserId = useUserStore((s) => s.currentUserId)
  const currentUser = users.find((u) => u.id === currentUserId) ?? null
  const switchUser = useUserStore((s) => s.switchUser)
  const compareCount = useCompareStore((s) => s.selectedIds.length)
  const addActivity = useUIStore((s) => s.addActivity)
  const devices = useDeviceStore((s) => s.devices)
  const themes = useThemeStore((s) => s.themes)

  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const mobileSearchRef = useRef<HTMLDivElement>(null)

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return { devices: [], themes: [] }
    const q = searchQuery.toLowerCase()
    return {
      devices: devices.filter(
        (d) => d.name.toLowerCase().includes(q) || d.brand.toLowerCase().includes(q)
      ).slice(0, 5),
      themes: themes.filter(
        (t) => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
      ).slice(0, 5),
    }
  }, [searchQuery, devices, themes])

  const hasResults = searchResults.devices.length > 0 || searchResults.themes.length > 0

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false)
      }
      if (mobileSearchRef.current && !mobileSearchRef.current.contains(e.target as Node)) {
        setMobileSearchOpen(false)
        setSearchQuery('')
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSwitchUser = (userId: string | null) => {
    switchUser(userId)
    addActivity('user_switched', userId ? `Switched to ${users.find(u => u.id === userId)?.name}` : 'Logged out', userId ?? undefined)
  }

  const handleSearchSelect = (path: string) => {
    navigate(path)
    setSearchQuery('')
    setSearchOpen(false)
    setMobileSearchOpen(false)
  }

  const searchResultsDropdown = (
    <div className="absolute top-full left-0 right-0 mt-1 rounded-md border bg-popover shadow-md z-50 overflow-hidden">
      {!hasResults ? (
        <div className="p-4 text-center text-sm text-muted-foreground">
          No results for "{searchQuery}"
        </div>
      ) : (
        <div className="max-h-80 overflow-y-auto">
          {searchResults.devices.length > 0 && (
            <div>
              <div className="px-3 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50">Devices</div>
              {searchResults.devices.map((d) => (
                <button
                  key={d.id}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-accent transition-colors text-left"
                  onClick={() => handleSearchSelect(`/device/${d.id}`)}
                >
                  <Monitor className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="truncate">{d.name}</span>
                  <span className="text-xs text-muted-foreground ml-auto shrink-0">${d.price}</span>
                </button>
              ))}
            </div>
          )}
          {searchResults.themes.length > 0 && (
            <div>
              <div className="px-3 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50">Threads</div>
              {searchResults.themes.map((t) => (
                <button
                  key={t.id}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-accent transition-colors text-left"
                  onClick={() => handleSearchSelect(`/themes/${t.id}`)}
                >
                  <MessageSquare className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="truncate">{t.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )

  return (
    <header className="sticky top-0.5 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center gap-4 px-4 md:px-6">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg shrink-0">
          <Monitor className="h-5 w-5 text-primary" />
          <span className="hidden sm:inline">MiniPC Hub</span>
        </Link>

        {/* Desktop nav links */}
        <nav className="hidden md:flex items-center gap-1 ml-2">
          {navLinks.map((link) => {
            const isActive = link.path === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(link.path)
            return (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-accent text-accent-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                )}
              >
                <link.icon className="h-4 w-4" />
                {link.label}
              </Link>
            )
          })}
        </nav>

        {/* Desktop Search */}
        <div className="flex-1 max-w-md mx-auto hidden md:block" ref={searchRef}>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search devices, threads..."
              className="pl-9 h-9 bg-muted/50"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setSearchOpen(true) }}
              onFocus={() => searchQuery.trim() && setSearchOpen(true)}
            />
            {searchQuery && (
              <button
                className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
                onClick={() => { setSearchQuery(''); setSearchOpen(false) }}
              >
                <X className="h-4 w-4" />
              </button>
            )}
            {searchOpen && searchQuery.trim() && searchResultsDropdown}
          </div>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {/* Mobile search button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileSearchOpen(true)}
          >
            <Search className="h-5 w-5" />
          </Button>

          <Button variant="ghost" size="icon" className="relative" onClick={() => navigate('/compare')}>
            <GitCompareArrows className="h-5 w-5" />
            {compareCount > 0 && (
              <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-[10px]">
                {compareCount}
              </Badge>
            )}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs bg-primary/10 text-primary">
                    {currentUser ? currentUser.name[0].toUpperCase() : '?'}
                  </AvatarFallback>
                </Avatar>
                {currentUser?.role === 'admin' && (
                  <Shield className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 text-primary fill-primary/20" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>
                {currentUser ? (
                  <div className="flex items-center gap-2">
                    {currentUser.name}
                    {currentUser.role === 'admin' && (
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0">Admin</Badge>
                    )}
                  </div>
                ) : 'Not logged in'}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {users.map((user) => (
                <DropdownMenuItem
                  key={user.id}
                  onClick={() => handleSwitchUser(user.id)}
                  className={currentUser?.id === user.id ? 'bg-accent' : ''}
                >
                  <User className="h-4 w-4 mr-2" />
                  {user.name}
                  {user.role === 'admin' && <Shield className="h-3 w-3 ml-auto text-primary" />}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleSwitchUser(null)}>
                <LogOut className="h-4 w-4 mr-2" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Mobile search overlay */}
      {mobileSearchOpen && (
        <div
          ref={mobileSearchRef}
          className="absolute inset-x-0 top-0 z-50 bg-background border-b p-3 md:hidden animate-slide-down"
        >
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              autoFocus
              placeholder="Search devices, threads..."
              className="pl-9 pr-9 h-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button
              className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
              onClick={() => { setSearchQuery(''); setMobileSearchOpen(false) }}
            >
              <X className="h-4 w-4" />
            </button>
            {searchQuery.trim() && searchResultsDropdown}
          </div>
        </div>
      )}
    </header>
  )
}
