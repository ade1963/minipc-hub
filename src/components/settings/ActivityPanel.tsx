import { Plus, Edit, Trash2, Settings2, Wrench, Activity } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { EmptyState } from '@/components/shared/EmptyState'
import { useUIStore } from '@/store/ui-store'
import { useUserStore } from '@/store/user-store'

const iconMap: Record<string, typeof Activity> = {
  feature_added: Plus,
  feature_edited: Edit,
  feature_deleted: Trash2,
  device_added: Plus,
  device_edited: Settings2,
  comment_posted: Activity,
  comment_edited: Edit,
  comment_deleted: Trash2,
  theme_created: Activity,
  user_switched: Activity,
  settings_changed: Wrench,
}

export function ActivityPanel() {
  const activities = useUIStore((s) => s.activities)
  const users = useUserStore((s) => s.users)

  if (activities.length === 0) {
    return (
      <EmptyState
        icon={Activity}
        title="No activity yet"
        description="Actions you take will appear here in real time."
      />
    )
  }

  return (
    <div className="space-y-1">
      {activities.map((entry, idx) => {
        const Icon = iconMap[entry.action] ?? Activity
        const user = entry.userId ? users.find((u) => u.id === entry.userId) : null
        return (
          <div
            key={entry.id}
            className="flex items-start gap-3 py-2.5 px-1 animate-fade-in-up"
            style={{ animationDelay: `${idx * 30}ms` }}
          >
            <div className="rounded-full bg-muted p-1.5 mt-0.5">
              <Icon className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm">{entry.description}</p>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(entry.timestamp), { addSuffix: true })}
                {user && <> &middot; {user.name}</>}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
