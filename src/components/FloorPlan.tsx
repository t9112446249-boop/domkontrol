import { Cylinder, Siren, type LucideIcon } from 'lucide-react'
import type { KeyboardEvent } from 'react'
import { ROOMS } from '../data/apartment'
import { useHome } from '../store/useHome'
import type { RoomId } from '../types'
import { num, sensorValue } from '../utils/format'
import { sensorIcon } from './sensorIcons'
import { STATUS } from './ui/Status'

const ROOM_RECTS: Record<RoomId, { x: number; y: number; w: number; h: number }> = {
  living: { x: 10, y: 10, w: 300, h: 210 },
  kitchen: { x: 310, y: 10, w: 320, h: 210 },
  bedroom: { x: 10, y: 220, w: 250, h: 190 },
  hall: { x: 260, y: 220, w: 180, h: 190 },
  bath: { x: 440, y: 220, w: 190, h: 190 },
}

const SENSOR_POS: Record<string, [number, number]> = {
  'window-living': [160, 40],
  'climate-living': [270, 180],
  'leak-sink': [348, 48],
  'leak-washer': [590, 50],
  'gas-kitchen': [590, 120],
  'climate-kitchen': [530, 180],
  'window-bedroom': [44, 345],
  'climate-bedroom': [220, 370],
  'smoke-hall': [400, 330],
  'meter-power': [300, 370],
  'leak-bath': [480, 315],
  'meter-cold': [480, 372],
  'meter-hot': [535, 372],
}

interface PinProps {
  x: number
  y: number
  icon: LucideIcon
  color: string
  label: string
  alarm?: boolean
  onClick?: () => void
}

function Pin({ x, y, icon: Icon, color, label, alarm, onClick }: PinProps) {
  const button = onClick && {
    role: 'button',
    tabIndex: 0,
    onClick,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        onClick()
      }
    },
    className: 'cursor-pointer',
  }
  return (
    <g aria-label={label} {...button}>
      <title>{label}</title>
      <circle cx={x} cy={y} r={27} fill="transparent" />
      {alarm && <circle cx={x} cy={y} r={20} fill={color} className="plan-ring" />}
      <circle cx={x} cy={y} r={20} fill={color} stroke="#fff" strokeWidth={3} style={{ transition: 'fill .4s' }} />
      <Icon x={x - 11} y={y - 11} width={22} height={22} color="#fff" aria-hidden />
    </g>
  )
}

interface Props {
  onSensor?: (id: string) => void
  onValve?: () => void
}

export function FloorPlan({ onSensor, onValve }: Props) {
  const sensors = useHome((s) => s.sensors)
  const valve = useHome((s) => s.valve)
  const siren = useHome((s) => s.siren)

  const roomFill = (room: RoomId) => {
    const list = sensors.filter((s) => s.room === room)
    if (list.some((s) => s.status === 'alarm')) return '#fee2e2'
    if (list.some((s) => s.status === 'warn')) return '#fef9c3'
    return '#f8fafc'
  }
  const isOpen = (id: string) => sensors.some((s) => s.id === id && s.open)
  const leaking = sensors.some((s) => s.id === 'leak-bath' && s.status === 'alarm')
  const valveClosed = valve.state === 'closed' || valve.state === 'closing'

  return (
    <svg viewBox="0 0 640 420" className="h-auto w-full" role={onSensor ? 'group' : 'img'} aria-label="План квартиры с датчиками">
      {(Object.keys(ROOM_RECTS) as RoomId[]).map((id) => {
        const { x, y, w, h } = ROOM_RECTS[id]
        const climate = sensors.find((s) => s.type === 'climate' && s.room === id)
        return (
          <g key={id}>
            <rect className="plan-room" x={x} y={y} width={w} height={h} fill={roomFill(id)} stroke="#64748b" strokeWidth={4} />
            <text x={x + 18} y={y + 88 - (id === 'hall' || id === 'bath' || id === 'bedroom' ? 50 : 0)} fontSize={19} fontWeight={600} fill="#334155">
              {ROOMS[id]}
            </text>
            {climate && (
              <text x={x + 18} y={y + 118 - (id === 'bedroom' ? 50 : 0)} fontSize={24} fontWeight={700} fill="#0f172a">
                {num(climate.temp!, 1)} °C
              </text>
            )}
          </g>
        )
      })}

      {/* Дверные проёмы */}
      <g stroke="#f8fafc" strokeWidth={6}>
        <path d="M268 220h34M350 220h44M260 285v40M440 275v36M325 410h48" />
      </g>
      <path d="M325 410h48" stroke="#94a3b8" strokeWidth={3} strokeDasharray="6 5" />

      {/* Окна: закрытое — линия в стене, открытое — распахнутая створка */}
      <g strokeWidth={7} strokeLinecap="round" stroke="#7dd3fc">
        <path d="M415 10h100" />
        <path d="M110 10h100" />
        <path d={isOpen('window-bedroom') ? 'M10 300l36 -34' : 'M10 300v90'} stroke={isOpen('window-bedroom') ? '#ca8a04' : '#7dd3fc'} />
      </g>

      {/* Лужа под датчиком в ванной */}
      <ellipse cx={500} cy={330} rx={leaking ? 52 : 0} ry={leaking ? 24 : 0} fill="#60a5fa" opacity={0.45} style={{ transition: 'all 1.2s ease-out' }} />

      {/* Стояк и ввод воды */}
      <path d="M590 408V272" stroke={valveClosed ? '#cbd5e1' : '#60a5fa'} strokeWidth={7} strokeLinecap="round" style={{ transition: 'stroke 1s' }} />

      {sensors.map((s) => (
        <Pin
          key={s.id}
          x={SENSOR_POS[s.id][0]}
          y={SENSOR_POS[s.id][1]}
          icon={sensorIcon(s)}
          color={STATUS[s.status].fill}
          alarm={s.status === 'alarm'}
          label={`${s.name}: ${sensorValue(s)}`}
          onClick={onSensor && (() => onSensor(s.id))}
        />
      ))}
      <Pin
        x={590}
        y={320}
        icon={Cylinder}
        color={valveClosed ? '#475569' : '#2563eb'}
        label={valveClosed ? 'Кран на вводе: закрыт' : 'Кран на вводе: открыт'}
        onClick={onValve}
      />
      <text x={590} y={360} textAnchor="middle" fontSize={15} fontWeight={600} fill="#334155" stroke="#fff" strokeWidth={4} paintOrder="stroke">
        {{ open: 'открыт', closed: 'закрыт', opening: 'открываю', closing: 'закрываю' }[valve.state]}
      </text>
      <Pin x={290} y={300} icon={Siren} color={siren ? '#dc2626' : '#94a3b8'} alarm={siren} label={siren ? 'Сирена включена' : 'Сирена: тихо'} />
    </svg>
  )
}
