// Descarga el área de Bella Vista a Zona Colonial desde la API de OSM, en teselas.
import { existsSync, writeFileSync, mkdirSync } from 'node:fs'

const W = -69.965, E = -69.875, S = 18.44, N = 18.49
const DX = 0.018, DY = 0.0167
mkdirSync('tiles', { recursive: true })

const jobs = []
for (let x = W; x < E - 1e-9; x += DX)
  for (let y = S; y < N - 1e-9; y += DY)
    jobs.push([x, y, Math.min(x + DX, E), Math.min(y + DY, N)].map((v) => +v.toFixed(5)))

for (const [w, s, e, n] of jobs) {
  const f = `tiles/${w}_${s}.osm`
  if (existsSync(f)) continue
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(`https://api.openstreetmap.org/api/0.6/map?bbox=${w},${s},${e},${n}`, {
        headers: { 'User-Agent': 'parklink-mockup/0.1 (academic project)' },
        signal: AbortSignal.timeout(120000),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const t = await res.text()
      writeFileSync(f, t)
      console.log(`ok ${f} ${(t.length / 1e6).toFixed(1)} MB`)
      break
    } catch (err) {
      console.log(`fallo ${f} intento ${attempt}: ${err.message}`)
      await new Promise((r) => setTimeout(r, 4000 * attempt))
    }
  }
  await new Promise((r) => setTimeout(r, 1500))
}
console.log('listo', jobs.length, 'teselas')
