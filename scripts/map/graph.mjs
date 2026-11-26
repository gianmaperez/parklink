// Convierte las teselas OSM en una red de calles compacta para calcular rutas dentro de la app.
// Uso: node graph.mjs <salida.ts>   (correr después de tiles.mjs)
// Salida: intersecciones, tramos (con largo en metros, nombre, sentido y tipo de vía) y la forma de cada tramo.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

const W = -69.965, E = -69.875, S = 18.44, N = 18.49
const COS = Math.cos(((S + N) / 2) * (Math.PI / 180))
const VW = 1000
const K = VW / ((E - W) * COS)
const VH = Math.round((N - S) * K)
const proj = (lat, lon) => [(lon - W) * COS * K, (N - lat) * K]

// Tipo de vía: 0 principal, 1 secundaria, 2 terciaria, 3 enlace, 4 local, 5 peatonal (solo a pie)
const CLS = {
  motorway: 0, trunk: 0, primary: 0,
  secondary: 1,
  tertiary: 2,
  motorway_link: 3, trunk_link: 3, primary_link: 3, secondary_link: 3, tertiary_link: 3,
  residential: 4, unclassified: 4, living_street: 4,
  pedestrian: 5,
}

const nodes = new Map()
const ways = new Map()
for (const f of readdirSync('tiles')) {
  const xml = readFileSync(`tiles/${f}`, 'utf8')
  for (const m of xml.matchAll(/<node id="(\d+)"[^>]*?lat="([-\d.]+)" lon="([-\d.]+)"/g)) nodes.set(m[1], [+m[2], +m[3]])
  for (const m of xml.matchAll(/<way id="(\d+)"[^>]*>([\s\S]*?)<\/way>/g)) {
    if (ways.has(m[1])) continue
    const tags = Object.fromEntries([...m[2].matchAll(/<tag k="([^"]+)" v="([^"]*)"/g)].map((x) => [x[1], x[2]]))
    if (!(tags.highway in CLS)) continue
    if (tags.access === 'private' || tags.access === 'no') continue
    const refs = [...m[2].matchAll(/<nd ref="(\d+)"/g)].map((x) => x[1])
    ways.set(m[1], { refs, tags })
  }
}

const inside = ([la, lo]) => la > S - 0.003 && la < N + 0.003 && lo > W - 0.003 && lo < E + 0.003

// Cuántas vías usan cada nodo: los que comparten 2 o más son intersecciones.
const use = new Map()
for (const w of ways.values()) {
  const seen = new Set()
  for (const r of w.refs) {
    if (seen.has(r)) continue
    seen.add(r)
    use.set(r, (use.get(r) || 0) + 1)
  }
}

function meters([la1, lo1], [la2, lo2]) {
  const R = 6371000, r = Math.PI / 180
  const a = Math.sin(((la2 - la1) * r) / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin(((lo2 - lo1) * r) / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

function shortName(n) {
  if (!n) return ''
  return n
    .replace(/^Avenida /, 'Av. ')
    .replace(/^Autopista /, 'Autopista ')
    .replace(/^Calle /, 'C/ ')
}

const vid = new Map() // id OSM del nodo -> índice de vértice
const vxy = []
function vertex(ref) {
  let i = vid.get(ref)
  if (i === undefined) {
    i = vxy.length / 2
    vid.set(ref, i)
    const [x, y] = proj(...nodes.get(ref))
    vxy.push(Math.round(x * 10), Math.round(y * 10))
  }
  return i
}

const names = ['']
const nameIdx = new Map([['', 0]])
const nameOf = (n) => {
  const s = shortName(n)
  if (!nameIdx.has(s)) { nameIdx.set(s, names.length); names.push(s) }
  return nameIdx.get(s)
}

// Douglas-Peucker para la forma intermedia de cada tramo
function simplify(p, tol) {
  if (p.length < 3) return p
  const keep = new Uint8Array(p.length)
  keep[0] = keep[p.length - 1] = 1
  const stack = [[0, p.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop()
    let max = 0, idx = -1
    const [x1, y1] = p[a], [x2, y2] = p[b]
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * p[i][0] - dx * p[i][1] + x2 * y1 - y2 * x1) / len
      if (d > max) { max = d; idx = i }
    }
    if (max > tol && idx > 0) { keep[idx] = 1; stack.push([a, idx], [idx, b]) }
  }
  return p.filter((_, i) => keep[i])
}

const edges = [] // a, b, metros, nombre, sentido, tipo
const geom = []
for (const w of ways.values()) {
  const t = w.tags
  const refs = w.refs.filter((r) => nodes.has(r))
  if (refs.length < 2) continue
  if (!refs.some((r) => inside(nodes.get(r)))) continue
  const cls = CLS[t.highway]
  let oneway = 0
  if (t.oneway === 'yes' || t.oneway === '1' || t.oneway === 'true' || t.junction === 'roundabout' || t.highway === 'motorway') oneway = 1
  if (t.oneway === '-1' || t.oneway === 'reverse') oneway = -1
  if (t.oneway === 'no') oneway = 0
  if (cls === 5) oneway = 0
  const name = nameOf(t.name || t.ref || '')

  let start = 0
  for (let i = 1; i < refs.length; i++) {
    const r = refs[i]
    const isEnd = i === refs.length - 1
    if (!isEnd && (use.get(r) || 0) < 2) continue
    const seg = refs.slice(start, i + 1)
    if (seg[0] !== seg[seg.length - 1]) {
      let len = 0
      for (let k = 1; k < seg.length; k++) len += meters(nodes.get(seg[k - 1]), nodes.get(seg[k]))
      const a = vertex(seg[0]), b = vertex(seg[seg.length - 1])
      const pts = simplify(seg.map((x) => proj(...nodes.get(x))), 0.35).slice(1, -1)
      edges.push(a, b, Math.max(1, Math.round(len)), name, oneway, cls)
      geom.push(pts.map(([x, y]) => `${Math.round(x * 10)},${Math.round(y * 10)}`).join(' '))
    }
    start = i
  }
}

const ts = `// Generado por scripts/map/graph.mjs a partir de datos de OpenStreetMap (© OpenStreetMap, licencia ODbL).
// No editar a mano. Red de calles para calcular rutas dentro de la app, sin servicios externos.
// Coordenadas en décimas de unidad del mapa (las mismas de cityMap.ts, multiplicadas por 10).

/** Vértices (intersecciones): x0, y0, x1, y1, ... */
export const G_VERTS: number[] = ${JSON.stringify(vxy)}
/** Tramos, 6 valores por tramo: desde, hasta, metros, nombre, sentido (0 doble, 1 ida, -1 vuelta), tipo de vía. */
export const G_EDGES: number[] = ${JSON.stringify(edges)}
/** Forma intermedia de cada tramo: "x,y x,y ..." */
export const G_GEOM: string[] = ${JSON.stringify(geom)}
/** Nombres de calles. */
export const G_NAMES: string[] = ${JSON.stringify(names)}
`
writeFileSync(process.argv[2], ts)
console.error('vértices', vxy.length / 2, 'tramos', edges.length / 6, 'nombres', names.length, 'bytes', ts.length, 'vista', VW, VH)
