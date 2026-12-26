import {
  AlarmSmoke,
  AppWindow,
  Cylinder,
  Droplets,
  Flame,
  Gauge,
  House,
  Settings2,
  Thermometer,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import type { EventSource, Sensor } from '../types'

export const SOURCE_ICONS: Record<EventSource, LucideIcon> = {
  leak: Droplets,
  climate: Thermometer,
  smoke: AlarmSmoke,
  gas: Flame,
  window: AppWindow,
  meter: Gauge,
  valve: Cylinder,
  mode: House,
  system: Settings2,
  heating: Thermometer,
}

export const sensorIcon = (s: Sensor) => (s.id === 'meter-power' ? Zap : SOURCE_ICONS[s.type])
