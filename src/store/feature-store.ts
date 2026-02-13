import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DynamicFeature } from '@/types'
import { seedFeatures } from '@/data/features'
import { useUIStore } from './ui-store'

interface FeatureState {
  features: DynamicFeature[]
  addFeature: (feature: DynamicFeature) => string | null
  updateFeature: (key: string, updates: Partial<DynamicFeature>) => string | null
  deleteFeature: (key: string) => void
  getFeaturesByGroup: () => Record<string, DynamicFeature[]>
  getGroups: () => string[]
}

export const useFeatureStore = create<FeatureState>()(
  persist(
    (set, get) => ({
      features: seedFeatures,
      addFeature: (feature) => {
        const { features } = get()
        if (features.some((f) => f.key === feature.key)) {
          return `A feature with key "${feature.key}" already exists`
        }
        if (!feature.label.trim()) {
          return 'Feature label cannot be empty'
        }
        set({ features: [...features, feature] })
        useUIStore.getState().addActivity('feature_added', `Feature "${feature.label}" added`)
        return null
      },
      updateFeature: (key, updates) => {
        const { features } = get()
        if (updates.label !== undefined && !updates.label.trim()) {
          return 'Feature label cannot be empty'
        }
        if (updates.key && updates.key !== key && features.some((f) => f.key === updates.key)) {
          return `A feature with key "${updates.key}" already exists`
        }
        set({
          features: features.map((f) =>
            f.key === key ? { ...f, ...updates } : f
          ),
        })
        const feature = features.find((f) => f.key === key)
        useUIStore.getState().addActivity('feature_edited', `Feature "${feature?.label ?? key}" updated`)
        return null
      },
      deleteFeature: (key) => {
        const { features } = get()
        const feature = features.find((f) => f.key === key)
        set({ features: features.filter((f) => f.key !== key) })
        useUIStore.getState().addActivity('feature_deleted', `Feature "${feature?.label ?? key}" deleted`)
      },
      getFeaturesByGroup: () => {
        const { features } = get()
        return features.reduce<Record<string, DynamicFeature[]>>((acc, f) => {
          if (!acc[f.group]) acc[f.group] = []
          acc[f.group].push(f)
          return acc
        }, {})
      },
      getGroups: () => {
        const { features } = get()
        return [...new Set(features.map((f) => f.group))]
      },
    }),
    {
      name: 'minipc-feature-store',
      storage: {
        getItem: (name) => {
          const str = sessionStorage.getItem(name)
          return str ? JSON.parse(str) : null
        },
        setItem: (name, value) => {
          sessionStorage.setItem(name, JSON.stringify(value))
        },
        removeItem: (name) => {
          sessionStorage.removeItem(name)
        },
      },
    }
  )
)
