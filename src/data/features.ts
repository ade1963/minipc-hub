import type { DynamicFeature } from '@/types'

export const seedFeatures: DynamicFeature[] = [
  { key: 'cpu', label: 'Processor', type: 'text', group: 'Processing', },
  { key: 'cpu_cores', label: 'CPU Cores / Threads', type: 'text', group: 'Processing' },
  { key: 'gpu', label: 'Integrated GPU', type: 'text', group: 'Processing' },
  { key: 'ram', label: 'RAM', type: 'select', options: ['8GB', '16GB', '32GB', '64GB'], group: 'Memory & Storage' },
  { key: 'ram_type', label: 'RAM Type', type: 'text', group: 'Memory & Storage' },
  { key: 'storage', label: 'Storage', type: 'text', group: 'Memory & Storage' },
  { key: 'os', label: 'Operating System', type: 'select', options: ['Windows 11 Pro', 'Windows 11 Home', 'Linux', 'No OS'], group: 'Software' },
  { key: 'wifi', label: 'WiFi', type: 'text', group: 'Connectivity' },
  { key: 'bluetooth', label: 'Bluetooth', type: 'text', group: 'Connectivity' },
  { key: 'ethernet', label: 'Ethernet', type: 'text', group: 'Connectivity' },
  { key: 'ports', label: 'USB Ports', type: 'text', group: 'I/O' },
  { key: 'display_out', label: 'Display Output', type: 'text', group: 'I/O' },
  { key: 'tdp', label: 'TDP', type: 'number', unit: 'W', group: 'Power' },
  { key: 'psu', label: 'Power Supply', type: 'text', group: 'Power' },
  { key: 'dimensions', label: 'Dimensions', type: 'text', group: 'Physical' },
  { key: 'weight', label: 'Weight', type: 'text', group: 'Physical' },
  { key: 'vesa', label: 'VESA Mount', type: 'boolean', group: 'Physical' },
]
