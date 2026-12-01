import { MAP_BOUNDS, project } from '../data/cityMap'
import type { Pt } from '../lib/route'

/** Estado del permiso y del seguimiento de ubicación. */
export type GpsState =
  | 'sin-pedir'
  | 'pidiendo'
  | 'activa'
  | 'fuera-del-area'
  | 'negada'
  | 'no-disponible'
  | 'sin-https'
  | 'error'

export interface GpsInfo {
  state: GpsState
  /** Precisión informada por el dispositivo, en metros. */
  accuracy?: number
  /** Última lectura real, aunque caiga fuera del área del mapa. */
  lat?: number
  lon?: number
  /** Distancia en kilómetros hasta el borde del área cubierta, si estás fuera. */
  kmAlArea?: number
  /** Rumbo informado por el dispositivo, en grados desde el norte. */
  heading?: number | null
  /** Velocidad informada por el dispositivo, en metros por segundo. */
  speed?: number | null
  updatedAt?: number
}

export const AREA_LABEL = 'Bella Vista, Piantini, Naco, Gazcue y Zona Colonial'

/** Un grado de latitud son unos 111,320 metros; el mapa usa esa misma escala. */
const UNIDADES_POR_METRO = 11714.189092676143 / 111320

/** Convierte una distancia en metros a unidades del mapa, para dibujar el círculo de precisión. */
export function metrosAUnidades(m: number): number {
  return m * UNIDADES_POR_METRO
}

export function dentroDelArea(lat: number, lon: number): boolean {
  const { west, east, south, north } = MAP_BOUNDS
  return lat >= south && lat <= north && lon >= west && lon <= east
}

export function puntoDesdeGps(lat: number, lon: number): Pt | null {
  return dentroDelArea(lat, lon) ? project(lat, lon) : null
}

/** Distancia aproximada, en kilómetros, desde un punto al borde del área cubierta. */
export function kmHastaElArea(lat: number, lon: number): number {
  const { west, east, south, north } = MAP_BOUNDS
  const dLat = lat < south ? south - lat : lat > north ? lat - north : 0
  const dLon = lon < west ? west - lon : lon > east ? lon - east : 0
  const kmLat = dLat * 110.57
  const kmLon = dLon * 111.32 * Math.cos((lat * Math.PI) / 180)
  return Math.sqrt(kmLat * kmLat + kmLon * kmLon)
}

/**
 * La API de geolocalización solo funciona en contextos seguros. En el celular eso
 * significa HTTPS: el enlace publicado sirve, pero abrir el servidor local por la
 * red Wi-Fi (http://192.168...) no, y conviene decirlo en pantalla en vez de fallar.
 */
export function soportaUbicacion(): GpsState | null {
  if (typeof navigator === 'undefined' || !navigator.geolocation) return 'no-disponible'
  if (typeof window !== 'undefined' && !window.isSecureContext) return 'sin-https'
  return null
}
