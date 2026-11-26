// Genera el código QR para poner en la presentación.
// Uso:  node scripts/qr.mjs https://tu-enlace.netlify.app/app.html [nombre]
// Deja PNG y SVG en la carpeta qr/. Todo se genera aquí, sin servicios externos.
import { mkdir, writeFile } from 'node:fs/promises'
import { toFile, toString as qrToString } from 'qrcode'

const url = process.argv[2]
const name = process.argv[3] ?? 'ParkLink_app_QR'

if (!url) {
  console.error('Falta el enlace.\n  node scripts/qr.mjs https://tu-enlace/app.html [nombre]')
  process.exit(1)
}
try {
  // eslint-disable-next-line no-new
  new URL(url)
} catch {
  console.error(`"${url}" no parece un enlace válido. Incluye https://`)
  process.exit(1)
}

const opts = {
  // Alta corrección de errores: el QR sigue leyéndose aunque se vea de lejos o con reflejo.
  errorCorrectionLevel: 'H',
  margin: 2,
  color: { dark: '#0A0F14', light: '#FFFFFF' },
}

await mkdir('qr', { recursive: true })
await toFile(`qr/${name}.png`, url, { ...opts, type: 'png', width: 1400 })
await writeFile(`qr/${name}.svg`, await qrToString(url, { ...opts, type: 'svg' }), 'utf8')

console.log(`Listo.
  qr/${name}.png   para pegar en la presentación (1400 px)
  qr/${name}.svg   si lo quieres a cualquier tamaño sin perder nitidez
  Apunta a: ${url}

Antes de presentar, escanéalo con tu propio celular usando datos móviles,
no el Wi-Fi de la casa, para comprobar que abre desde fuera.`)
