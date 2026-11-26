import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { MAP_BOUNDS, project } from '../data/cityMap'
import { DESTINATIONS, TOWERS, type Tower, type Zone } from '../data/towers'
import { costsFrom, type Pt } from '../lib/route'
import type { Booking, Membership, UserLocation } from './types'

/** Ubicación de ejemplo del conductor: zona de Av. Máximo Gómez, entre Gazcue y Naco. */
export const EXAMPLE_LOCATION: Pt = project(18.4645, -69.916)

/** Cada cuánto cambia la disponibilidad simulada. */
const TICK_MS = 3500

const EXAMPLE_HISTORY: Booking[] = [
  { code: 'PL-NA4821', towerId: 'naco-2', arrival: '7:30 p. m.', hours: 2, vehicle: 'Toyota Corolla gris, A000001', total: 150, last4: '4242', status: 'done', dateLabel: 'Ayer' },
  { code: 'PL-ZO1197', towerId: 'colonial-2', arrival: '8:00 p. m.', hours: 3, vehicle: 'Toyota Corolla gris, A000001', total: 225, last4: '4242', status: 'done', dateLabel: '28 oct' },
]

export interface Travel {
  /** En carro desde tu ubicación hasta la torre. */
  drive: { seconds: number; meters: number }
  /** A pie desde la torre hasta tu destino. */
  walk: { seconds: number; meters: number }
}

interface Store {
  towers: Tower[]
  tower: (id: string) => Tower
  /** Último cambio de disponibilidad (ms). */
  updatedAt: number
  /** Torres que cambiaron en el último ciclo, para resaltarlas. */
  changed: Set<string>
  user: UserLocation
  setUser: (u: UserLocation) => void
  destination: Zone
  setDestination: (z: Zone) => void
  destPoint: Pt
  travel: Record<string, Travel>
  membership: Membership
  setMembership: (m: Membership) => void
  bookings: Booking[]
  activeBooking: Booking | undefined
  addBooking: (b: Booking) => void
  finishBooking: (code: string) => void
}

const Ctx = createContext<Store | null>(null)

export function useStore(): Store {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore fuera de StoreProvider')
  return s
}

/** Simulación de entradas y salidas: cada torre tiende a su nivel de ejemplo, con ruido. */
function nextFree(t: Tower, current: number): number {
  const base = TOWERS.find((x) => x.id === t.id)!.free
  const pull = (base - current) * 0.18
  const noise = (Math.random() - 0.5) * 4.2
  const next = Math.round(current + pull + noise)
  return Math.min(t.capacity, Math.max(0, next))
}

export function StoreProvider({ children, initialDestination = 'Piantini' }: { children: ReactNode; initialDestination?: Zone }) {
  const [free, setFree] = useState<Record<string, number>>(() => Object.fromEntries(TOWERS.map((t) => [t.id, t.free])))
  const [updatedAt, setUpdatedAt] = useState(() => Date.now())
  const [changed, setChanged] = useState<Set<string>>(new Set())
  const [user, setUser] = useState<UserLocation>({ p: EXAMPLE_LOCATION, source: 'example' })
  const [destination, setDestination] = useState<Zone>(initialDestination)
  const [membership, setMembership] = useState<Membership>(null)
  const [bookings, setBookings] = useState<Booking[]>(EXAMPLE_HISTORY)

  useEffect(() => {
    const id = setInterval(() => {
      setFree((prev) => {
        const next = { ...prev }
        const ch = new Set<string>()
        // En cada ciclo cambian unas pocas torres, como en la vida real.
        const pool = [...TOWERS].sort(() => Math.random() - 0.5).slice(0, 3)
        for (const t of pool) {
          const v = nextFree(t, prev[t.id])
          if (v !== prev[t.id]) {
            next[t.id] = v
            ch.add(t.id)
          }
        }
        setChanged(ch)
        return next
      })
      setUpdatedAt(Date.now())
    }, TICK_MS)
    return () => clearInterval(id)
  }, [])

  const towers = useMemo(() => TOWERS.map((t) => ({ ...t, free: free[t.id] })), [free])
  const destPoint: Pt = [DESTINATIONS[destination].x, DESTINATIONS[destination].y]

  const travel = useMemo(() => {
    const pts: Pt[] = TOWERS.map((t) => [t.x, t.y])
    const drive = costsFrom(user.p, pts, 'drive')
    // A pie: una sola búsqueda desde el destino (las calles a pie van en ambos sentidos).
    const walk = costsFrom(destPoint, pts, 'walk')
    return Object.fromEntries(TOWERS.map((t, i) => [t.id, { drive: drive[i], walk: walk[i] }]))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.p[0], user.p[1], destination])

  const store: Store = {
    towers,
    tower: (id) => towers.find((t) => t.id === id)!,
    updatedAt,
    changed,
    user,
    setUser,
    destination,
    setDestination,
    destPoint,
    travel,
    membership,
    setMembership,
    bookings,
    activeBooking: bookings.find((b) => b.status === 'active'),
    addBooking: (b) => setBookings((bs) => [b, ...bs.map((x) => (x.status === 'active' ? { ...x, status: 'done' as const } : x))]),
    finishBooking: (code) => setBookings((bs) => bs.map((x) => (x.code === code ? { ...x, status: 'done' } : x))),
  }

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

/** Convierte latitud y longitud del GPS a punto del mapa, si cae dentro del área. */
export function gpsToPoint(lat: number, lon: number): Pt | null {
  const { west, east, south, north } = MAP_BOUNDS
  if (lat < south || lat > north || lon < west || lon > east) return null
  return project(lat, lon)
}
