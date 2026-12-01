// Área que cubre el mapa embebido, compartida por build.mjs y graph.mjs para que no se desincronicen.
//
// Dos niveles de detalle, para poder calcular rutas desde cualquier punto del Gran Santo Domingo
// sin que los datos se vuelvan enormes:
//   NUCLEO: las cinco zonas con torres. Todas las calles, incluidas las locales.
//   AREA:   el Gran Santo Domingo. Solo vías principales, secundarias y terciarias.

/** Zonas con torres: Bella Vista, Piantini, Naco, Gazcue y Zona Colonial. */
export const NUCLEO = { W: -69.965, E: -69.875, S: 18.44, N: 18.49 }

/** Gran Santo Domingo: de Los Alcarrizos a San Isidro, y de la costa a Villa Mella. */
export const AREA = { W: -70.06, E: -69.74, S: 18.4, N: 18.58 }

export const COS = Math.cos(((AREA.S + AREA.N) / 2) * (Math.PI / 180))

/**
 * Misma escala que la versión anterior del mapa: así el núcleo conserva su precisión
 * (una décima de unidad sigue siendo algo menos de un metro) y solo crece el lienzo.
 */
export const K = 11714.189092676143

export const VW = Math.round((AREA.E - AREA.W) * COS * K)
export const VH = Math.round((AREA.N - AREA.S) * K)

export const proj = (lat, lon) => [(lon - AREA.W) * COS * K, (AREA.N - lat) * K]

export const enNucleo = (lat, lon) => lat >= NUCLEO.S && lat <= NUCLEO.N && lon >= NUCLEO.W && lon <= NUCLEO.E
export const enArea = (lat, lon) => lat >= AREA.S && lat <= AREA.N && lon >= AREA.W && lon <= AREA.E

/**
 * Lee las teselas del núcleo y, si existe, el archivo de vías principales del área
 * metropolitana descargado con metro.mjs. Las teselas van primero: si una vía aparece
 * en las dos fuentes, se queda la del núcleo, que trae más detalle.
 */
export function cargarOsm(readdirSync, readFileSync) {
  const nodes = new Map()
  const ways = new Map()
  const archivos = readdirSync('tiles').map((f) => `tiles/${f}`)
  try {
    readFileSync('metro.osm')
    archivos.push('metro.osm')
  } catch {
    console.log('aviso: no hay metro.osm, solo se usa el nucleo. Corre antes: node metro.mjs')
  }
  for (const ruta of archivos) {
    const xml = readFileSync(ruta, 'utf8')
    for (const m of xml.matchAll(/<node id="(\d+)"[^>]*?lat="([-\d.]+)" lon="([-\d.]+)"/g)) {
      if (!nodes.has(m[1])) nodes.set(m[1], [+m[2], +m[3]])
    }
    for (const m of xml.matchAll(/<way id="(\d+)"[^>]*>([\s\S]*?)<\/way>/g)) {
      if (ways.has(m[1])) continue
      const refs = [...m[2].matchAll(/<nd ref="(\d+)"/g)].map((x) => x[1])
      const tags = Object.fromEntries([...m[2].matchAll(/<tag k="([^"]+)" v="([^"]*)"/g)].map((x) => [x[1], x[2]]))
      ways.set(m[1], { refs, tags })
    }
  }
  return { nodes, ways }
}
