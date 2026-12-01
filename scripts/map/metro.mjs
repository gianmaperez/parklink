// Descarga las vías principales del Gran Santo Domingo desde Overpass, en una sola consulta.
// Uso: node metro.mjs        (deja metro.osm junto a las teselas del núcleo)
//
// Se usa Overpass y no la API de edición de OSM porque aquí solo hacen falta las vías
// de jerarquía alta de un área grande: es una consulta filtrada en lugar de cientos de
// teselas completas.
import { existsSync, writeFileSync } from 'node:fs'
import { AREA } from './area.mjs'

if (existsSync('metro.osm')) {
  console.log('metro.osm ya existe. Bórralo si quieres volver a descargarlo.')
  process.exit(0)
}

const TIPOS = 'motorway|trunk|primary|secondary|tertiary|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link'
const consulta = `[out:xml][timeout:180];
(
  way["highway"~"^(${TIPOS})$"](${AREA.S},${AREA.W},${AREA.N},${AREA.E});
);
(._;>;);
out;`

const ESPEJOS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
]

for (const url of ESPEJOS) {
  try {
    console.log('consultando', url)
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'User-Agent': 'parklink-mockup/0.1 (academic project)', 'Content-Type': 'text/plain' },
      body: consulta,
      signal: AbortSignal.timeout(300000),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const t = await res.text()
    if (t.length < 100000) throw new Error('respuesta demasiado corta')
    writeFileSync('metro.osm', t)
    console.log(`listo metro.osm ${(t.length / 1e6).toFixed(1)} MB`)
    process.exit(0)
  } catch (err) {
    console.log('fallo:', err.message)
  }
}
console.error('No se pudo descargar. Intenta más tarde: Overpass limita las consultas grandes.')
process.exit(1)
