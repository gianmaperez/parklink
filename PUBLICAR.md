# Publicar ParkLink y el QR de la presentación

## Enlaces en vivo

| Página | Para qué | Enlace |
| --- | --- | --- |
| Sitio | Presentación de la empresa y landing en `#/sitio`. Es lo que muestras tú desde tu computadora. | https://gianmaperez.github.io/parklink/ |
| **App** | **Solo la app**, a pantalla completa en el celular. Es la del QR para el jurado. | https://gianmaperez.github.io/parklink/app.html |

Repositorio: https://github.com/gianmaperez/parklink
El código vive en la rama `main`; la rama `gh-pages` solo guarda el sitio compilado.

Las dos páginas salen del mismo código y comparten pantallas, mapa y datos:
si cambias un precio, cambia en las dos.

## Actualizar lo publicado

```
npm run build
npm run publicar
```

El enlace no cambia, así que **el QR de la presentación sigue sirviendo**.
GitHub tarda entre uno y dos minutos en servir la versión nueva.

Si además cambiaste código, súbelo a `main`:

```
git add -A
git commit -m "lo que cambiaste"
git push
```

## El QR

Ya está generado en `qr/ParkLink_app_QR.png` (1400 px) y `qr/ParkLink_app_QR.svg`,
apuntando a la página de la app. Se genera en tu computadora, sin servicios externos.

Para rehacerlo o apuntarlo a otro enlace:

```
npm run qr https://gianmaperez.github.io/parklink/app.html
```

### Antes de presentar

- **Escanéalo tú con datos móviles**, con el Wi-Fi del celular apagado.
  Es la única forma de saber que el jurado podrá entrar.
- Pon el enlace escrito debajo del QR en la lámina, por si a alguien le falla la cámara.
- Que el QR ocupe al menos 5 cm en la lámina proyectada, con margen blanco alrededor.
- Avísales que es un mockup: la app lo dice en una franja fija arriba.

## Qué NO está en el repositorio

El repositorio es público, así que dejé fuera a propósito (ver `.gitignore`):

- La presentación de la profesora (`Presentación_S10.pdf`): no es nuestra para publicarla.
- Las entregas del curso en PDF y Excel, incluido el análisis financiero.
- Las capturas de `contexto-diseno/` y la imagen de WhatsApp.

Si en algún momento quieres que el código deje de ser público, el repositorio se puede
poner en privado, pero entonces GitHub Pages deja de servir el enlace en el plan gratis.

## Probar en tu celular sin publicar

`abrir-celular.bat` levanta el servidor local. Abre en el teléfono la dirección
"Network" que aparece en la ventana, agregándole `/app.html`. Las dos cosas tienen
que estar en la misma Wi-Fi y sin VPN.

## Nota sobre Netlify

El proyecto también está en https://parklinkrd.netlify.app (`npm run build` y
`netlify deploy --prod --dir=dist`). Lo dejamos de lado para el QR porque en el plan
gratis Netlify inyecta un distintivo fijo "Powered by Netlify" en la esquina inferior
derecha que tapa la pestaña Membresía. La hoja de estilos ya reserva ese espacio si el
distintivo aparece, pero en GitHub Pages no existe y la app se ve como fue diseñada.
