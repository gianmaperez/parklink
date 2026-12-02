import type { Pt } from '../lib/route'

export interface Booking {
  code: string
  towerId: string
  arrival: string
  hours: number
  vehicle: string
  total: number
  last4: string
  status: 'active' | 'done'
  /** Texto de fecha para el historial (ejemplo). */
  dateLabel: string
}

export type Membership =
  | { kind: 'bank'; bank: string }
  /** Suscripción propia: hay cuenta de ParkLink y una tarjeta que paga la mensualidad. */
  | { kind: 'subscription'; nombre: string; correo: string; last4: string }
  | null

export type Screen =
  | { name: 'home' }
  | { name: 'detail'; towerId: string }
  | { name: 'route'; towerId: string }
  | { name: 'navigate'; towerId: string }
  | { name: 'reserve'; towerId: string }
  | { name: 'confirm'; booking: Booking; view?: boolean }
  | { name: 'direct'; towerId: string }
  | { name: 'membership' }
  | { name: 'bookings' }

export interface Nav {
  go: (s: Screen) => void
  back: () => void
  home: () => void
  /** Reemplaza la pantalla actual (por ejemplo, de la ruta a la navegación). */
  replace: (s: Screen) => void
  tab: (t: 'home' | 'bookings' | 'membership') => void
}

export interface UserLocation {
  p: Pt
  source: 'example' | 'gps' | 'manual'
}
