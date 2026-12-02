// Todos los datos de este archivo son de ejemplo (ilustrativos).
// No representan torres construidas, direcciones reales ni precios definidos.

import { MAP_BOUNDS, project } from './cityMap'

export type Zone = 'Piantini' | 'Naco' | 'Gazcue' | 'Bella Vista' | 'Zona Colonial'

export const ZONES: Zone[] = ['Piantini', 'Naco', 'Gazcue', 'Bella Vista', 'Zona Colonial']

export type Availability = 'available' | 'few' | 'full'

export interface Tower {
  id: string
  name: string
  zone: Zone
  free: number
  capacity: number
  hours: string
  /** Punto ilustrativo dentro del sector, sobre el mapa real de OpenStreetMap. No es una dirección real. */
  lat: number
  lon: number
  /** Coordenadas en el mapa (calculadas). */
  x: number
  y: number
}

export const FEW_THRESHOLD = 5

/**
 * Plazas por torre. Las diez son iguales, como en el plan de negocio:
 * 10 torres x 300 plazas = 3,000 plazas en la red.
 */
export const CAPACIDAD = 300

/**
 * Las dos torres de cada zona quedan a lados opuestos del centro del sector,
 * separadas alrededor de 1.1 km: con 300 plazas cada una no tendría sentido
 * ponerlas a la vuelta de la esquina, pero tampoco tan lejos que ninguna quede
 * a menos de diez minutos a pie del destino, que es la promesa del producto.
 * Siguen siendo coordenadas ilustrativas dentro del sector, no direcciones reales.
 */
type TowerSeed = Omit<Tower, 'x' | 'y'>

const SEEDS: TowerSeed[] = [
  { id: 'piantini-1', name: 'Piantini 1', zone: 'Piantini', free: 84, capacity: CAPACIDAD, hours: 'Abierta 24 horas', lat: 18.4788, lon: -69.9391 },
  { id: 'piantini-2', name: 'Piantini 2', zone: 'Piantini', free: 0, capacity: CAPACIDAD, hours: '6:00 a. m. a 11:00 p. m.', lat: 18.4708, lon: -69.9321 },
  { id: 'naco-1', name: 'Naco 1', zone: 'Naco', free: 4, capacity: CAPACIDAD, hours: '6:00 a. m. a 11:00 p. m.', lat: 18.479, lon: -69.9296 },
  { id: 'naco-2', name: 'Naco 2', zone: 'Naco', free: 137, capacity: CAPACIDAD, hours: 'Abierta 24 horas', lat: 18.471, lon: -69.9226 },
  { id: 'gazcue-1', name: 'Gazcue 1', zone: 'Gazcue', free: 3, capacity: CAPACIDAD, hours: '6:00 a. m. a 10:00 p. m.', lat: 18.4724, lon: -69.9091 },
  { id: 'gazcue-2', name: 'Gazcue 2', zone: 'Gazcue', free: 96, capacity: CAPACIDAD, hours: 'Abierta 24 horas', lat: 18.4644, lon: -69.9021 },
  { id: 'bella-vista-1', name: 'Bella Vista 1', zone: 'Bella Vista', free: 41, capacity: CAPACIDAD, hours: '6:00 a. m. a 11:00 p. m.', lat: 18.4562, lon: -69.952 },
  { id: 'bella-vista-2', name: 'Bella Vista 2', zone: 'Bella Vista', free: 0, capacity: CAPACIDAD, hours: '6:00 a. m. a 10:00 p. m.', lat: 18.4482, lon: -69.945 },
  { id: 'colonial-1', name: 'Zona Colonial 1', zone: 'Zona Colonial', free: 5, capacity: CAPACIDAD, hours: '7:00 a. m. a 12:00 a. m.', lat: 18.4766, lon: -69.8895 },
  { id: 'colonial-2', name: 'Zona Colonial 2', zone: 'Zona Colonial', free: 118, capacity: CAPACIDAD, hours: 'Abierta 24 horas', lat: 18.4705, lon: -69.8835 },
]

export const TOWERS: Tower[] = SEEDS.map((t) => {
  const [x, y] = project(t.lat, t.lon)
  return { ...t, x, y }
})

/** Destino de ejemplo en el centro de cada sector (centro según OpenStreetMap). */
const DEST_SEEDS: Record<Zone, { label: string; lat: number; lon: number }> = {
  Piantini: { label: 'Oficina en Piantini', lat: 18.4748, lon: -69.9356 },
  Naco: { label: 'Restaurante en Naco', lat: 18.475, lon: -69.9261 },
  Gazcue: { label: 'Cita en Gazcue', lat: 18.4684, lon: -69.9056 },
  'Bella Vista': { label: 'Compras en Bella Vista', lat: 18.4522, lon: -69.9485 },
  'Zona Colonial': { label: 'Cena en la Zona Colonial', lat: 18.4733, lon: -69.886 },
}

export const DESTINATIONS = Object.fromEntries(
  Object.entries(DEST_SEEDS).map(([z, d]) => {
    const [x, y] = project(d.lat, d.lon)
    return [z, { ...d, x, y }]
  }),
) as Record<Zone, { label: string; lat: number; lon: number; x: number; y: number }>

/** Metros a unidades del mapa (para dibujar radios a pie). */
export const UNITS_PER_METER = project(MAP_BOUNDS.north - 1 / 111320, MAP_BOUNDS.west)[1]

export function availability(t: Tower): Availability {
  if (t.free === 0) return 'full'
  if (t.free <= FEW_THRESHOLD) return 'few'
  return 'available'
}

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  available: 'Con espacio',
  few: 'Quedan pocos',
  full: 'Llena',
}

export function getTower(id: string): Tower {
  const t = TOWERS.find((t) => t.id === id)
  if (!t) throw new Error(`Torre no encontrada: ${id}`)
  return t
}

/** Distancia en línea recta, en metros. */
function meters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000
  const r = Math.PI / 180
  const dLat = (lat2 - lat1) * r
  const dLon = (lon2 - lon1) * r
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

/** A pie: 80 m por minuto. */
export const WALK_M_PER_MIN = 80
/** Las calles no van en línea recta: se suma un 25 % a la distancia. */
const ROUTE_FACTOR = 1.25

/**
 * Tiempo estimado desde el destino hasta la torre. Estimación ilustrativa
 * a partir de la distancia en el mapa, no una ruta real.
 */
export function travelFrom(zone: Zone, t: Tower): { walk: number; mode: 'walk' | 'drive'; minutes: number } {
  const d = DESTINATIONS[zone]
  const m = meters(d.lat, d.lon, t.lat, t.lon) * ROUTE_FACTOR
  const walk = Math.max(2, Math.round(m / WALK_M_PER_MIN))
  if (walk <= 15) return { walk, mode: 'walk', minutes: walk }
  // En carro, unos 20 km/h promedio en hora de tráfico, más 3 min para entrar.
  return { walk, mode: 'drive', minutes: Math.round((m / 1000 / 20) * 60) + 3 }
}

export function towersNear(zone: Zone): Tower[] {
  return [...TOWERS].sort((a, b) => travelFrom(zone, a).walk - travelFrom(zone, b).walk)
}

/** Torre con espacio más cercana a otra torre (para sugerir cuando una está llena). */
export function nearestWithSpace(from: Tower, list: Tower[] = TOWERS): Tower | undefined {
  return list.filter((t) => t.id !== from.id && t.free > 0).sort(
    (a, b) => meters(from.lat, from.lon, a.lat, a.lon) - meters(from.lat, from.lon, b.lat, b.lon),
  )[0]
}

// Precios de ejemplo. ParkLink no tiene precios definidos.
// Son los mismos del modelo financiero de las actividades S09 y S10, para que la app
// y los números del plan de negocio digan lo mismo.
// Referencia de mercado: parqueos formales en la Zona Colonial RD$50 a RD$100 por hora.
export const EXAMPLE_RATE_PER_HOUR = 100

/** Suscripción propia de ParkLink, y membresía de banco sin beneficio premium. La paga el usuario. */
export const EXAMPLE_MEMBERSHIP_MONTHLY = 3100

/** Tarjetas premium: el banco cubre la membresía y el usuario no paga. */
export const EXAMPLE_BANK_PREMIUM_MONTHLY = 2500

export function formatRD(n: number): string {
  return `RD$${n.toLocaleString('es-DO')}`
}

export const EXAMPLE_VEHICLES = [
  { id: 'v1', label: 'Toyota Corolla gris', plate: 'A000001' },
  { id: 'v2', label: 'Honda CR-V blanca', plate: 'G000002' },
]

export const ARRIVAL_TIMES = ['9:00 a. m.', '9:30 a. m.', '10:00 a. m.', '10:30 a. m.', '11:00 a. m.', '12:00 p. m.', '2:00 p. m.', '6:00 p. m.']
