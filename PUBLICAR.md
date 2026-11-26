# Publicar ParkLink y armar el QR para la presentación

El proyecto genera **dos páginas** desde el mismo código:

| Página | Para qué | Enlace |
| --- | --- | --- |
| `index.html` | El sitio: presentación de la empresa y landing en `#/sitio`. Es lo que muestras tú desde tu computadora. | `.../index.html` o solo `.../` |
| `app.html` | **Solo la app**, sin nada de la web. A pantalla completa en el celular. Es la que va en el QR. | `.../app.html` |

Las dos salen de `npm run build` y comparten el mismo código de pantallas, mapa y datos:
si cambias un precio, cambia en las dos.

---

## 1. Generar los archivos

```
npm run build
```

Deja todo listo en la carpeta `dist`. Esa carpeta es lo único que se publica.

## 2. Subirlo a internet

El jurado va a entrar desde sus propios celulares, con sus datos móviles. Por eso no
sirve el Wi-Fi de tu casa ni `abrir-celular.bat`: hace falta un enlace público.

**Opción recomendada: Netlify Drop.** Es arrastrar una carpeta, sin instalar nada.

1. Entra a `app.netlify.com/drop`.
2. Arrastra la carpeta `dist` completa a la página.
3. Te da un enlace del tipo `https://algo-algo-123456.netlify.app`.
4. Crea la cuenta gratis cuando te lo pida (puedes entrar con tu correo o con GitHub).
   Sin cuenta el enlace es temporal y se cae en unas horas; con cuenta queda fijo.
5. En *Site configuration → Change site name* puedes dejarlo como `parklink-sdq`,
   para que el enlace sea `https://parklink-sdq.netlify.app` y quepa bien en la lámina.

Si prefieres GitHub Pages o Vercel también funcionan: el build usa rutas relativas,
así que sirve igual en la raíz de un dominio o dentro de una subcarpeta.

**Cada vez que cambies algo:** `npm run build` otra vez y vuelve a arrastrar `dist`.
El enlace se mantiene, así que el QR de la presentación sigue sirviendo.

## 3. Generar el QR

Con el enlace ya publicado, apuntando a **`/app.html`**:

```
npm run qr https://parklink-sdq.netlify.app/app.html
```

Deja dos archivos en la carpeta `qr/`:

- `ParkLink_app_QR.png` (1400 px) para pegar en la presentación.
- `ParkLink_app_QR.svg` si lo quieres a cualquier tamaño sin que se vea pixelado.

El QR se genera en tu computadora, no pasa por ningún servicio externo.

## 4. Antes de presentar

- **Escanéalo tú primero con datos móviles**, con el Wi-Fi del celular apagado.
  Es la única forma de saber que el jurado podrá entrar.
- En la lámina, pon el enlace escrito debajo del QR. Si a alguien le falla la cámara,
  lo escribe a mano.
- Que el QR ocupe al menos 5 cm en la lámina proyectada, con margen blanco alrededor.
- Avísales que es un mockup: la app dice "Simulación. Datos de ejemplo" en una franja fija.

## 5. Probarlo en tu celular sin publicar

Para pruebas rápidas en tu propia red sigue sirviendo `abrir-celular.bat`:
abre la dirección "Network" que aparece en la ventana, agregándole `/app.html`.
Las dos computadoras tienen que estar en la misma Wi-Fi y sin VPN.
