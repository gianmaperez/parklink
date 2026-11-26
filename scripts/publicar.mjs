// Publica la carpeta dist en la rama gh-pages del repositorio.
// Uso:  npm run build  y luego  npm run publicar
// La rama gh-pages solo guarda el sitio ya compilado; el código vive en main.
import { execFileSync } from 'node:child_process'
import { existsSync, writeFileSync } from 'node:fs'

const REPO = 'https://github.com/gianmaperez/parklink.git'
const AUTOR = 'Gianmarco Perez'
const CORREO = '361209825+gianmaperez@users.noreply.github.com'

if (!existsSync('dist/index.html') || !existsSync('dist/app.html')) {
  console.error('No encuentro dist/index.html y dist/app.html. Corre primero:  npm run build')
  process.exit(1)
}

const git = (...args) => execFileSync('git', args, { cwd: 'dist', stdio: 'pipe' }).toString().trim()

// GitHub Pages ignora las carpetas que empiezan por guion bajo si no está este archivo.
writeFileSync('dist/.nojekyll', '')

if (!existsSync('dist/.git')) {
  git('init', '-q')
  git('checkout', '-q', '-b', 'gh-pages')
}
git('config', 'user.name', AUTOR)
git('config', 'user.email', CORREO)
git('add', '-A')
try {
  git('-c', 'commit.gpgsign=false', 'commit', '-q', '-m', `Publicar ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`)
} catch {
  console.log('No había cambios nuevos que publicar.')
}
git('push', '-q', '-f', REPO, 'gh-pages')

console.log(`Publicado.
  Sitio: https://gianmaperez.github.io/parklink/
  App:   https://gianmaperez.github.io/parklink/app.html

El enlace no cambia, así que el QR de la presentación sigue sirviendo.
GitHub tarda entre uno y dos minutos en servir la versión nueva.`)
