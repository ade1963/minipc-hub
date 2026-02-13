export interface User {
  id: string
  name: string
  avatar: string
  role: 'admin' | 'user' | 'guest'
}

export type FeatureType = 'text' | 'number' | 'select' | 'boolean'

export interface DynamicFeature {
  key: string
  label: string
  type: FeatureType
  options?: string[]
  group: string
  unit?: string
}

export type FeatureValue = string | number | boolean | null

export interface Device {
  id: string
  name: string
  brand: string
  image: string
  price: number
  description: string
  featureValues: Record<string, FeatureValue>
  createdAt: string
  bookmarked?: boolean
}

export interface Theme {
  id: string
  title: string
  description: string
  tags: string[]
  authorId: string
  createdAt: string
  messageCount: number
  lastActivityAt: string
}

export interface Attachment {
  id: string
  name: string
  type: string
  size: number
  dataUrl: string
}

export interface Reaction {
  emoji: string
  userIds: string[]
}

export interface Comment {
  id: string
  themeId: string
  authorId: string
  content: string
  attachments: Attachment[]
  reactions: Reaction[]
  replyToId?: string
  createdAt: string
}

export type ActivityAction =
  | 'feature_added'
  | 'feature_edited'
  | 'feature_deleted'
  | 'device_added'
  | 'device_edited'
  | 'comment_posted'
  | 'comment_edited'
  | 'comment_deleted'
  | 'theme_created'
  | 'user_switched'
  | 'settings_changed'

export interface ActivityEntry {
  id: string
  action: ActivityAction
  description: string
  timestamp: string
  userId?: string
}

export type ViewMode = 'grid' | 'list'
export type ThemeMode = 'light' | 'dark'
export type Density = 'comfortable' | 'compact'
