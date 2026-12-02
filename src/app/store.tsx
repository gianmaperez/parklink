import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { MAP_BOUNDS, project } from '../data/cityMap'
import { kmHastaElArea, puntoDesdeGps, soportaUbicacion, type GpsInfo } from './geo'
import { DESTINATIONS, TOWERS, type Tower, type Zone } from '../data/towers'
import { costsFrom, type Pt } from '../lib/route'
import type { Booking, Cuenta, MedioPago, Membership, UserLocation } from './types'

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
  /** Estado del permiso y del seguimiento de ubicación en vivo. */
  gps: GpsInfo
  /** Pide el permiso y queda siguiendo la posición mientras la app esté abierta. */
  pedirUbicacion: () => void
  /** Deja de seguir y vuelve a la ubicación de ejemplo. */
  usarEjemplo: () => void
  destination: Zone
  setDestination: (z: Zone) => void
  destPoint: Pt
  travel: Record<string, Travel>
  membership: Membership
  setMembership: (m: Membership) => void
  /** Cuenta del conductor, independiente de la membresía. */
  cuenta: Cuenta | null
  setCuenta: (c: Cuenta | null) => void
  /** Tarjeta del cobro recurrente. */
  pago: MedioPago | null
  setPago: (p: MedioPago | null) => void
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
/**
 * Disponibilidad simulada: cada torre oscila alrededor de su valor base.
 * El movimiento se escala con la capacidad, para que en una torre de 300 plazas
 * entren y salgan varios carros por ciclo y no uno solo.
 */
function nextFree(t: Tower, current: number): number {
  const base = TOWERS.find((x) => x.id === t.id)!.free
  const pull = (base - current) * 0.18
  const amplitud = Math.max(3, t.capacity * 0.022)
  const noise = (Math.random() - 0.5) * 2 * amplitud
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
  const [cuenta, setCuenta] = useState<Cuenta | null>(null)
  const [pago, setPago] = useState<MedioPago | null>(null)
  const [bookings, setBookings] = useState<Booking[]>(EXAMPLE_HISTORY)
  const [gps, setGps] = useState<GpsInfo>({ state: 'sin-pedir' })
  const watchId = useRef<number | null>(null)

  const detenerWatch = () => {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current)
      watchId.current = null
    }
  }
  useEffect(() => detenerWatch, [])

  const pedirUbicacion = () => {
    const problema = soportaUbicacion()
    if (problema) {
      setGps({ state: problema })
      return
    }
    setGps({ state: 'pidiendo' })
    detenerWatch()
    // watchPosition en lugar de getCurrentPosition: la posición se sigue actualizando
    // mientras la app está abierta, que es lo que hace que se vea "en vivo".
    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude: lat, longitude: lon, accuracy, heading, speed } = pos.coords
        const p = puntoDesdeGps(lat, lon)
        if (p) {
          setUser({ p, source: 'gps' })
          setGps({ state: 'activa', accuracy, lat, lon, heading, speed, updatedAt: Date.now() })
        } else {
          // Fuera del área del mockup: conservamos la lectura real para poder
          // explicarlo en pantalla, pero las rutas siguen desde el punto de ejemplo.
          setGps({ state: 'fuera-del-area', accuracy, lat, lon, kmAlArea: kmHastaElArea(lat, lon), updatedAt: Date.now() })
        }
      },
      (err) => {
        setGps({ state: err.code === err.PERMISSION_DENIED ? 'negada' : 'error' })
        detenerWatch()
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 },
    )
  }

  const usarEjemplo = () => {
    detenerWatch()
    setUser({ p: EXAMPLE_LOCATION, source: 'example' })
    setGps((g) => ({ state: g.state === 'sin-pedir' || g.state === 'pidiendo' ? 'sin-pedir' : g.state }))
  }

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
    gps,
    pedirUbicacion,
    usarEjemplo,
    destination,
    setDestination,
    destPoint,
    travel,
    membership,
    setMembership,
    cuenta,
    setCuenta,
    pago,
    setPago,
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
