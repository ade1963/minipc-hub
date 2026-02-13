import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Device, FeatureValue } from '@/types'
import { seedDevices } from '@/data/devices'
import { useUIStore } from './ui-store'

interface DeviceState {
  devices: Device[]
  getDevice: (id: string) => Device | undefined
  addDevice: (device: Device) => void
  updateDevice: (deviceId: string, updates: Partial<Pick<Device, 'name' | 'brand' | 'price' | 'description'>>) => void
  updateDeviceFeature: (deviceId: string, featureKey: string, value: FeatureValue) => void
  toggleBookmark: (deviceId: string) => void
}

export const useDeviceStore = create<DeviceState>()(
  persist(
    (set, get) => ({
      devices: seedDevices,
      getDevice: (id) => get().devices.find((d) => d.id === id),
      addDevice: (device) => {
        set((state) => ({ devices: [...state.devices, device] }))
        useUIStore.getState().addActivity('device_added', `Device "${device.name}" added`)
      },
      updateDevice: (deviceId, updates) => {
        set((state) => ({
          devices: state.devices.map((d) =>
            d.id === deviceId ? { ...d, ...updates } : d
          ),
        }))
        useUIStore.getState().addActivity('device_edited', `Device "${get().devices.find(d => d.id === deviceId)?.name}" info updated`)
      },
      updateDeviceFeature: (deviceId, featureKey, value) => {
        set((state) => ({
          devices: state.devices.map((d) =>
            d.id === deviceId
              ? { ...d, featureValues: { ...d.featureValues, [featureKey]: value } }
              : d
          ),
        }))
        useUIStore.getState().addActivity('device_edited', `Feature value updated for device "${get().devices.find(d => d.id === deviceId)?.name}"`)
      },
      toggleBookmark: (deviceId) => {
        set((state) => ({
          devices: state.devices.map((d) =>
            d.id === deviceId ? { ...d, bookmarked: !d.bookmarked } : d
          ),
        }))
      },
    }),
    {
      name: 'minipc-device-store',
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
