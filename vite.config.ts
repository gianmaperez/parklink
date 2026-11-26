import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Rutas relativas: el build funciona en la raíz de un dominio y también
  // dentro de una subcarpeta (por ejemplo GitHub Pages en /ParkLink/).
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        // El sitio: presentación de la empresa y landing en #/sitio.
        sitio: 'index.html',
        // Solo la app, sin nada de la web. Es la que va en el QR.
        app: 'app.html',
      },
    },
  },
})
