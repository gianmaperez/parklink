// Cálculo de rutas dentro de la app, sobre la red de calles de OpenStreetMap embebida en roadGraph.ts.
// Ruta en carro respeta el sentido de las vías. A pie usa todas las calles en ambos sentidos.
// Tiempos ilustrativos: velocidades promedio en hora de tráfico, no datos reales de tránsito.

import { G_EDGES, G_GEOM, G_NAMES, G_VERTS } from '../data/roadGraph'
import { UNITS_PER_METER } from '../data/towers'

export type Mode = 'drive' | 'walk'
export type Pt = [number, number]

const NV = G_VERTS.length / 2
const NE = G_EDGES.length / 6
/** km/h por tipo de vía: principal, secundaria, terciaria, enlace, local. */
const DRIVE_KMH = [38, 30, 26, 28, 18, 0]
const WALK_MPS = 80 / 60
/** Minutos extra al llegar en carro: entrar a la torre y dejar el carro. */
const DRIVE_OVERHEAD_S = 60

const vx = (i: number) => G_VERTS[2 * i] / 10
const vy = (i: number) => G_VERTS[2 * i + 1] / 10

interface Adj {
  start: Int32Array
  to: Int32Array
  edge: Int32Array
  fwd: Uint8Array
}

function buildAdj(mode: Mode): Adj {
  const list: number[][] = Array.from({ length: NV }, () => [])
  for (let e = 0; e < NE; e++) {
    const a = G_EDGES[6 * e], b = G_EDGES[6 * e + 1], ow = G_EDGES[6 * e + 4], cls = G_EDGES[6 * e + 5]
    if (mode === 'drive' && cls === 5) continue
    const fwdOk = mode === 'walk' || ow !== -1
    const backOk = mode === 'walk' || ow !== 1
    if (fwdOk) list[a].push(b, e, 1)
    if (backOk) list[b].push(a, e, 0)
  }
  const start = new Int32Array(NV + 1)
  let n = 0
  for (let v = 0; v < NV; v++) {
    start[v] = n
    n += list[v].length / 3
  }
  start[NV] = n
  const to = new Int32Array(n), edge = new Int32Array(n), fwd = new Uint8Array(n)
  let k = 0
  for (let v = 0; v < NV; v++) {
    const l = list[v]
    for (let i = 0; i < l.length; i += 3) {
      to[k] = l[i]
      edge[k] = l[i + 1]
      fwd[k] = l[i + 2]
      k++
    }
  }
  return { start, to, edge, fwd }
}

const ADJ: Partial<Record<Mode, Adj>> = {}
const adj = (m: Mode) => (ADJ[m] ??= buildAdj(m))

function edgeCost(e: number, mode: Mode): number {
  const len = G_EDGES[6 * e + 2]
  if (mode === 'walk') return len / WALK_MPS
  return len / ((DRIVE_KMH[G_EDGES[6 * e + 5]] * 1000) / 3600)
}

/** Vértice más cercano que sirve para el modo (en carro, solo calles para carros). */
export function nearestVertex(x: number, y: number, mode: Mode): number {
  const A = adj(mode)
  let best = -1, bd = Infinity
  for (let v = 0; v < NV; v++) {
    if (A.start[v] === A.start[v + 1]) continue
    const d = (vx(v) - x) ** 2 + (vy(v) - y) ** 2
    if (d < bd) { bd = d; best = v }
  }
  return best
}

interface Tree {
  cost: Float64Array
  prevEdge: Int32Array
  prevFwd: Uint8Array
}

const treeCache = new Map<string, Tree>()

/** Dijkstra desde un vértice: costo en segundos a todos los demás. */
function shortestTree(src: number, mode: Mode): Tree {
  const key = `${mode}:${src}`
  const hit = treeCache.get(key)
  if (hit) return hit
  const A = adj(mode)
  const cost = new Float64Array(NV).fill(Infinity)
  const prevEdge = new Int32Array(NV).fill(-1)
  const prevFwd = new Uint8Array(NV)
  // montículo binario de (costo, vértice)
  const hc: number[] = [], hv: number[] = []
  const push = (c: number, v: number) => {
    let i = hc.length
    hc.push(c); hv.push(v)
    while (i > 0) {
      const p = (i - 1) >> 1
      if (hc[p] <= hc[i]) break
      ;[hc[p], hc[i]] = [hc[i], hc[p]]
      ;[hv[p], hv[i]] = [hv[i], hv[p]]
      i = p
    }
  }
  const pop = () => {
    const c = hc[0], v = hv[0]
    const lc = hc.pop()!, lv = hv.pop()!
    if (hc.length) {
      hc[0] = lc; hv[0] = lv
      let i = 0
      for (;;) {
        const l = 2 * i + 1, r = l + 1
        let m = i
        if (l < hc.length && hc[l] < hc[m]) m = l
        if (r < hc.length && hc[r] < hc[m]) m = r
        if (m === i) break
        ;[hc[m], hc[i]] = [hc[i], hc[m]]
        ;[hv[m], hv[i]] = [hv[i], hv[m]]
        i = m
      }
    }
    return [c, v] as const
  }
  cost[src] = 0
  push(0, src)
  while (hc.length) {
    const [c, v] = pop()
    if (c > cost[v]) continue
    for (let k = A.start[v]; k < A.start[v + 1]; k++) {
      const w = A.to[k]
      const nc = c + edgeCost(A.edge[k], mode)
      if (nc < cost[w]) {
        cost[w] = nc
        prevEdge[w] = A.edge[k]
        prevFwd[w] = A.fwd[k]
        push(nc, w)
      }
    }
  }
  const tree = { cost, prevEdge, prevFwd }
  if (treeCache.size > 24) treeCache.delete(treeCache.keys().next().value!)
  treeCache.set(key, tree)
  return tree
}

function edgePoints(e: number, forward: boolean): Pt[] {
  const a = G_EDGES[6 * e], b = G_EDGES[6 * e + 1]
  const mid: Pt[] = G_GEOM[e] ? G_GEOM[e].split(' ').map((s) => s.split(',').map((n) => +n / 10) as Pt) : []
  const pts: Pt[] = [[vx(a), vy(a)], ...mid, [vx(b), vy(b)]]
  return forward ? pts : pts.reverse()
}

export type StepType = 'start' | 'continue' | 'left' | 'right' | 'slight-left' | 'slight-right' | 'uturn' | 'arrive'

export interface Step {
  type: StepType
  /** Nombre de la calle por la que sigues (vacío si no tiene nombre en OSM). */
  street: string
  /** Metros desde el inicio de la ruta hasta este paso. */
  at: number
  /** Metros que recorres en este paso. */
  meters: number
  point: Pt
}

export interface Route {
  mode: Mode
  points: Pt[]
  /** Metros acumulados en cada punto de points. */
  cum: number[]
  meters: number
  seconds: number
  steps: Step[]
}

const M_PER_UNIT = 1 / UNITS_PER_METER
const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]) * M_PER_UNIT

function heading(a: Pt, b: Pt) {
  return Math.atan2(b[1] - a[1], b[0] - a[0])
}

/** Tipo de vuelta según el cambio de rumbo. En el mapa, y crece hacia abajo: ángulo positivo = derecha. */
function turnType(inA: Pt, inB: Pt, outA: Pt, outB: Pt): StepType {
  let d = ((heading(outA, outB) - heading(inA, inB)) * 180) / Math.PI
  while (d > 180) d -= 360
  while (d < -180) d += 360
  const ad = Math.abs(d)
  if (ad < 28) return 'continue'
  if (ad > 155) return 'uturn'
  if (ad < 60) return d > 0 ? 'slight-right' : 'slight-left'
  return d > 0 ? 'right' : 'left'
}

/** Último punto distinto de p antes del índice i, mirando hacia atrás (para medir rumbos sin ruido). */
function backFrom(pts: Pt[], i: number, minM = 12): Pt {
  for (let k = i - 1; k >= 0; k--) if (dist(pts[k], pts[i]) >= minM) return pts[k]
  return pts[0]
}
function aheadFrom(pts: Pt[], i: number, minM = 12): Pt {
  for (let k = i + 1; k < pts.length; k++) if (dist(pts[i], pts[k]) >= minM) return pts[k]
  return pts[pts.length - 1]
}

/** Ruta entre dos puntos del mapa. Devuelve null si no hay camino. */
export function route(from: Pt, to: Pt, mode: Mode): Route | null {
  const s = nearestVertex(from[0], from[1], mode)
  const t = nearestVertex(to[0], to[1], mode)
  if (s < 0 || t < 0) return null
  const tree = shortestTree(s, mode)
  if (!isFinite(tree.cost[t])) return null

  // Reconstruir la secuencia de tramos
  const seq: { e: number; fwd: boolean }[] = []
  for (let v = t; v !== s; ) {
    const e = tree.prevEdge[v]
    if (e < 0) break
    const fwd = tree.prevFwd[v] === 1
    seq.push({ e, fwd })
    v = fwd ? G_EDGES[6 * e] : G_EDGES[6 * e + 1]
  }
  seq.reverse()

  // Puntos, con conectores desde el punto exacto de origen y hasta el de llegada
  const points: Pt[] = [from]
  const startIdxOfEdge: number[] = []
  for (const { e, fwd } of seq) {
    const p = edgePoints(e, fwd)
    startIdxOfEdge.push(points.length)
    points.push(...p.slice(points.length ? 1 : 0))
  }
  if (!seq.length) points.push([vx(s), vy(s)])
  points.push(to)
  // Quitar puntos repetidos
  const clean: Pt[] = []
  const remap: number[] = []
  for (let i = 0; i < points.length; i++) {
    const last = clean[clean.length - 1]
    if (!last || last[0] !== points[i][0] || last[1] !== points[i][1]) clean.push(points[i])
    remap[i] = clean.length - 1
  }
  const cum = [0]
  for (let i = 1; i < clean.length; i++) cum.push(cum[i - 1] + dist(clean[i - 1], clean[i]))
  const meters = cum[cum.length - 1]

  // Pasos: agrupar tramos por nombre de calle y por vueltas marcadas
  interface G { street: string; startPt: number; type: StepType }
  const groups: G[] = []
  for (let k = 0; k < seq.length; k++) {
    const street = G_NAMES[G_EDGES[6 * seq[k].e + 3]] || ''
    const startPt = remap[startIdxOfEdge[k]]
    if (!groups.length) {
      groups.push({ street, startPt, type: 'start' })
      continue
    }
    const prev = groups[groups.length - 1]
    const ty = turnType(backFrom(clean, startPt), clean[startPt], clean[startPt], aheadFrom(clean, startPt))
    const sharp = ty === 'left' || ty === 'right' || ty === 'uturn'
    if (street !== prev.street || sharp) groups.push({ street, startPt, type: street !== prev.street ? ty : ty })
  }
  // Unir pasos muy cortos (menos de 30 m) con el anterior: no se dan instrucciones cada pocos metros.
  const merged: G[] = []
  for (let i = 0; i < groups.length; i++) {
    const g = groups[i]
    const end = i + 1 < groups.length ? groups[i + 1].startPt : clean.length - 1
    const len = cum[end] - cum[g.startPt]
    if (merged.length && len < 30 && i !== groups.length - 1) continue
    merged.push(g)
  }
  const steps: Step[] = merged.map((g, i) => {
    const end = i + 1 < merged.length ? merged[i + 1].startPt : clean.length - 1
    return { type: g.type, street: g.street, at: cum[g.startPt], meters: cum[end] - cum[g.startPt], point: clean[g.startPt] }
  })
  steps.push({ type: 'arrive', street: '', at: meters, meters: 0, point: to })
  if (steps[0]) steps[0].type = 'start'

  const seconds = mode === 'drive' ? tree.cost[t] + DRIVE_OVERHEAD_S : meters / WALK_MPS
  return { mode, points: clean, cum, meters, seconds, steps }
}

/** Tiempo desde un punto a varios destinos con una sola búsqueda (para la lista de torres). */
export function costsFrom(from: Pt, targets: Pt[], mode: Mode): { seconds: number; meters: number }[] {
  const s = nearestVertex(from[0], from[1], mode)
  if (s < 0) return targets.map(() => ({ seconds: Infinity, meters: Infinity }))
  const tree = shortestTree(s, mode)
  return targets.map((p) => {
    const t = nearestVertex(p[0], p[1], mode)
    const c = tree.cost[t]
    if (!isFinite(c)) return { seconds: Infinity, meters: Infinity }
    // metros reales del camino
    let m = 0
    for (let v = t; v !== s; ) {
      const e = tree.prevEdge[v]
      if (e < 0) break
      m += G_EDGES[6 * e + 2]
      v = tree.prevFwd[v] === 1 ? G_EDGES[6 * e] : G_EDGES[6 * e + 1]
    }
    return { seconds: mode === 'drive' ? c + DRIVE_OVERHEAD_S : m / WALK_MPS, meters: m }
  })
}

/** Punto y rumbo a cierta distancia (metros) sobre la ruta. */
export function pointAt(r: Route, m: number): { p: Pt; angle: number; i: number } {
  const { points, cum } = r
  if (m <= 0) return { p: points[0], angle: heading(points[0], points[1] ?? points[0]), i: 0 }
  if (m >= r.meters) {
    const n = points.length
    return { p: points[n - 1], angle: heading(points[Math.max(0, n - 2)], points[n - 1]), i: n - 1 }
  }
  let lo = 0, hi = cum.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (cum[mid] <= m) lo = mid
    else hi = mid
  }
  const f = (m - cum[lo]) / (cum[hi] - cum[lo] || 1)
  const a = points[lo], b = points[hi]
  return { p: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], angle: heading(a, b), i: lo }
}

/**
 * Proyecta una posición real sobre la ruta: devuelve cuántos metros lleva recorridos,
 * a qué distancia está de la línea y en qué tramo cae. Es lo que permite que la guía
 * avance con el GPS en lugar de con un temporizador.
 */
export function projectOnRoute(r: Route, p: Pt): { m: number; desvio: number; i: number } {
  const { points, cum } = r
  let mejor = { m: 0, desvio: Infinity, i: 0 }
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i], b = points[i + 1]
    const dx = b[0] - a[0], dy = b[1] - a[1]
    const len2 = dx * dx + dy * dy
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2))
    const q: Pt = [a[0] + dx * t, a[1] + dy * t]
    const d = dist(p, q)
    if (d < mejor.desvio) mejor = { m: cum[i] + dist(a, q), desvio: d, i }
  }
  return mejor
}

export function formatMeters(m: number): string {
  if (m < 950) return `${Math.max(10, Math.round(m / 10) * 10)} m`
  return `${(m / 1000).toFixed(1).replace('.', ',')} km`
}

export function formatMinutes(s: number): number {
  return Math.max(1, Math.round(s / 60))
}

export function stepText(st: Step, arriveLabel: string): string {
  const en = st.street ? ` en ${st.street}` : ''
  const por = st.street ? ` por ${st.street}` : ''
  switch (st.type) {
    case 'start':
      return st.street ? `Sal por ${st.street}` : 'Sal hacia la calle más cercana'
    case 'continue':
      return st.street ? `Sigue por ${st.street}` : 'Sigue derecho'
    case 'left':
      return `Gira a la izquierda${en}`
    case 'right':
      return `Gira a la derecha${en}`
    case 'slight-left':
      return `Mantente a la izquierda${por}`
    case 'slight-right':
      return `Mantente a la derecha${por}`
    case 'uturn':
      return `Da la vuelta${por}`
    case 'arrive':
      return `Llegas a ${arriveLabel}`
  }
}
