// Convierte las teselas OSM en trazos SVG simplificados para el mapa de ParkLink.
// Uso: node build.mjs <salida.ts>
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

export const W = -69.965, E = -69.875, S = 18.44, N = 18.49
const COS = Math.cos(((S + N) / 2) * (Math.PI / 180))
const VW = 1000
const K = VW / ((E - W) * COS)
const VH = Math.round((N - S) * K)
const proj = (lat, lon) => [(lon - W) * COS * K, (N - lat) * K]

const nodes = new Map()
const ways = new Map()
for (const f of readdirSync('tiles')) {
  const xml = readFileSync(`tiles/${f}`, 'utf8')
  for (const m of xml.matchAll(/<node id="(\d+)"[^>]*?lat="([-\d.]+)" lon="([-\d.]+)"/g)) nodes.set(m[1], [+m[2], +m[3]])
  for (const m of xml.matchAll(/<way id="(\d+)"[^>]*>([\s\S]*?)<\/way>/g)) {
    if (ways.has(m[1])) continue
    const refs = [...m[2].matchAll(/<nd ref="(\d+)"/g)].map((x) => x[1])
    const tags = Object.fromEntries([...m[2].matchAll(/<tag k="([^"]+)" v="([^"]*)"/g)].map((x) => [x[1], x[2]]))
    ways.set(m[1], { refs, tags })
  }
}

function pts(w) {
  return w.refs.map((r) => nodes.get(r)).filter(Boolean).map(([la, lo]) => proj(la, lo))
}

// Douglas-Peucker
function simplify(p, tol) {
  if (p.length < 3) return p
  const a0 = p[0], z0 = p[p.length - 1]
  if (p.length > 4 && a0[0] === z0[0] && a0[1] === z0[1]) {
    const h = Math.floor(p.length / 2)
    return [...simplifyOpen(p.slice(0, h + 1), tol).slice(0, -1), ...simplifyOpen(p.slice(h), tol)]
  }
  return simplifyOpen(p, tol)
}
function simplifyOpen(p, tol) {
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

const inView = (p) => p.some(([x, y]) => x > -50 && x < VW + 50 && y > -50 && y < VH + 50)
const r1 = (n) => Math.round(n * 10) / 10
const d = (p, close = false) => 'M' + p.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L') + (close ? 'Z' : '')

const CLASS = {
  motorway: 'major', trunk: 'major', primary: 'major', motorway_link: 'link', trunk_link: 'link', primary_link: 'link',
  secondary: 'secondary', secondary_link: 'link', tertiary: 'tertiary', tertiary_link: 'link',
  residential: 'minor', unclassified: 'minor', living_street: 'minor',
}
const out = { major: [], secondary: [], tertiary: [], minor: [], link: [], park: [], water: [], river: [] }
const coast = []
const named = new Map()

for (const w of ways.values()) {
  const t = w.tags
  const c = CLASS[t.highway]
  if (c) {
    const p = simplify(pts(w), c === 'minor' ? 1.2 : 0.8)
    if (p.length > 1 && inView(p)) {
      out[c].push(d(p))
      if ((c === 'major' || c === 'secondary') && t.name) {
        const L = named.get(t.name) || []
        L.push(...[p])
        named.set(t.name, L)
      }
    }
    continue
  }
  if (t.natural === 'coastline') { coast.push(w); continue }
  if (t.waterway === 'river' || t.waterway === 'riverbank') {
    const p = simplify(pts(w), 1)
    if (p.length > 1 && inView(p)) out.river.push(d(p))
    continue
  }
  if (t.natural === 'water' || t.water === 'river') {
    const p = simplify(pts(w), 1)
    if (p.length > 2 && inView(p)) out.water.push(d(p, true))
    continue
  }
  if (t.leisure === 'park' || t.landuse === 'grass' || t.leisure === 'golf_course' || t.landuse === 'forest' || t.natural === 'wood') {
    const p = simplify(pts(w), 1)
    if (p.length > 3 && inView(p)) {
      // solo áreas visibles a esta escala
      let a = 0
      for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; a += x1 * y2 - x2 * y1 }
      if (Math.abs(a / 2) > 120) out.park.push(d(p, true))
    }
  }
}

// Unir la costa en una sola línea y cerrar el mar por el sur.
const segs = coast.map((w) => w.refs.slice())
let changed = true
while (changed) {
  changed = false
  outer: for (let i = 0; i < segs.length; i++)
    for (let j = 0; j < segs.length; j++) {
      if (i === j) continue
      if (segs[i][segs[i].length - 1] === segs[j][0]) { segs[i] = segs[i].concat(segs[j].slice(1)); segs.splice(j, 1); changed = true; break outer }
    }
}
const coastLines = segs.map((s) => s.map((r) => nodes.get(r)).filter(Boolean).map(([la, lo]) => proj(la, lo))).filter((p) => p.length > 1 && inView(p))
coastLines.sort((a, b) => b.length - a.length)
const main = simplify(coastLines[0], 0.8)
// En OSM la tierra queda a la izquierda de la costa; el mar, a la derecha (al sur aquí).
const first = main[0], last = main[main.length - 1]
const sea = d([...main, [last[0], VH + 60], [first[0], VH + 60]], true)

const pathStats = Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length]))
console.error('viewBox', VW, VH, pathStats, 'costa', coastLines.map((c) => c.length), 'inicio', first.map(r1), 'fin', last.map(r1))
console.error('avenidas con nombre:', [...named.keys()].filter((n) => /Avenida|Autopista|Malec|Expreso/i.test(n)).join(' | '))

const join = (arr) => JSON.stringify(arr.join(''))
const ts = `// Generado a partir de datos de OpenStreetMap (© colaboradores de OpenStreetMap, ODbL).
// Área: Bella Vista a Zona Colonial, Santo Domingo. Proyección equirectangular simple.
// No editar a mano: lo produce scripts/build-map (ver README del mapa).

export const MAP_BOUNDS = { west: ${W}, east: ${E}, south: ${S}, north: ${N} }
export const MAP_W = ${VW}
export const MAP_H = ${VH}
const COS = ${COS}
const K = ${K}

/** Convierte latitud y longitud a coordenadas del mapa. */
export function project(lat: number, lon: number): [number, number] {
  return [(lon - MAP_BOUNDS.west) * COS * K, (MAP_BOUNDS.north - lat) * K]
}

export const SEA = ${JSON.stringify(sea)}
export const COAST = ${JSON.stringify(d(main))}
export const PARKS = ${join(out.park)}
export const WATER = ${join(out.water)}
export const RIVER = ${join(out.river)}
export const ROADS_MINOR = ${join(out.minor)}
export const ROADS_TERTIARY = ${join(out.tertiary)}
export const ROADS_SECONDARY = ${join([...out.secondary, ...out.link])}
export const ROADS_MAJOR = ${join(out.major)}
`
writeFileSync(process.argv[2], ts)
const named2 = {}
for (const [k, v] of named) named2[k] = v.map((p) => [p[0].map(r1), p[p.length - 1].map(r1)])
writeFileSync('named.json', JSON.stringify(named2, null, 1))
console.error('bytes', ts.length)

// Etiquetas de avenidas principales: el tramo más largo dentro de la vista.
const LABELS = {
  'Avenida Winston Churchill': 'Av. Winston Churchill',
  'Avenida Abraham Lincoln': 'Av. Abraham Lincoln',
  'Avenida 27 de Febrero': 'Av. 27 de Febrero',
  'Avenida John F. Kennedy': 'Av. John F. Kennedy',
  'Avenida Máximo Gómez': 'Av. Máximo Gómez',
  'Avenida Independencia': 'Av. Independencia',
  'Avenida Simón Bolívar': 'Av. Simón Bolívar',
  'Avenida George Washington': 'Av. George Washington',
  'Avenida Sarasota': 'Av. Sarasota',
  'Avenida Tiradentes': 'Av. Tiradentes',
}
const labels = []
for (const [osm, label] of Object.entries(LABELS)) {
  const segs = named.get(osm) || []
  let best = null, bestLen = 0
  for (const p of segs) {
    for (let i = 0; i < p.length - 1; i++) {
      const [x1, y1] = p[i], [x2, y2] = p[i + 1]
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2
      if (mx < 40 || mx > VW - 40 || my < 30 || my > VH - 30) continue
      const len = Math.hypot(x2 - x1, y2 - y1)
      if (len > bestLen) { bestLen = len; best = [x1, y1, x2, y2] }
    }
  }
  if (!best) continue
  const [x1, y1, x2, y2] = best
  let ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
  if (ang > 90) ang -= 180
  if (ang < -90) ang += 180
  labels.push({ text: label, x: r1((x1 + x2) / 2), y: r1((y1 + y2) / 2), angle: Math.round(ang), len: Math.round(bestLen) })
}
console.error('etiquetas', labels)
writeFileSync(process.argv[2], readFileSync(process.argv[2], 'utf8') + `\nexport const STREET_LABELS: { text: string; x: number; y: number; angle: number }[] = ${JSON.stringify(labels.map(({ len, ...l }) => l))}\n`)
