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

export type Membership = { kind: 'bank'; bank: string } | { kind: 'subscription' } | null

/**
 * Cuenta del conductor. Vive aparte de la membresía: puedes tener cuenta sin
 * suscripción, y quitar la suscripción no borra la cuenta.
 */
export interface Cuenta {
  nombre: string
  cedula: string
  correo: string
  telefono: string
}

/** Tarjeta con la que se cobra la mensualidad. Solo se guardan los últimos cuatro dígitos. */
export interface MedioPago {
  titular: string
  last4: string
  vence: string
}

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
  | { name: 'perfil' }

export interface Nav {
  go: (s: Screen) => void
  back: () => void
  home: () => void
  /** Reemplaza la pantalla actual (por ejemplo, de la ruta a la navegación). */
  replace: (s: Screen) => void
  tab: (t: 'home' | 'bookings' | 'membership' | 'perfil') => void
}

export interface UserLocation {
  p: Pt
  source: 'example' | 'gps' | 'manual'
}
