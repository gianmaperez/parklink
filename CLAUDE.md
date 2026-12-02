# ParkLink: contexto del proyecto para construir el mockup

Este archivo es el contexto base. Léelo completo antes de escribir código. Colócalo en la raíz del repositorio como `CLAUDE.md`.

## 1. Qué es ParkLink

ParkLink es una red de torres de parqueo automatizadas en Santo Domingo, República Dominicana, con una app que muestra los espacios libres antes de llegar. El conductor puede reservar, pagar y entrar a la torre sin entregar la llave a nadie.

Es un proyecto académico de BARNA Management School (curso Plan de Negocios para Emprendedores, profesora Leslie Aguirre). El mockup es una representación visual de la idea. No hay backend real, ni pagos reales, ni servicios de mapas de terceros en tiempo de ejecución (el mapa usa datos de OpenStreetMap embebidos en el proyecto, ver punto 10).

Equipo: Edgar De León, Gianmarco Pérez y Oscar Franco Figueroa.

## 2. Problema que eliminamos

No encontrar dónde dejar el carro cerca del destino. Datos de la encuesta del equipo (31 respuestas válidas de 35, muestra de conveniencia, 18 de 31 menores de 25 años):

- 25 de 31 batallaron para parquear la última vez.
- 19 de esos 25 llegaron tarde.
- 15 de 31 dejaron de ir en carro por el parqueo.
- 29 de 31 le dejan la llave a parqueros o valets al menos a veces.
- 10 de 31 han sufrido daños o robos.
- Prioridades al elegir dónde parquear: cercanía 26 de 31, seguridad 19 de 31, encontrar espacio rápido 9, precio 3, no entregar la llave 3, poder reservar 1.

Conclusión de diseño: la reserva es opcional y NO es el mensaje principal. Lo que más pesa es estar cerca, sentirse seguro y llegar a tiempo.

## 3. Audiencia

Conductores que van en carro, al menos una vez por semana, a Piantini, Naco, Gazcue, Bella Vista o la Zona Colonial para trabajar, comer o hacer compras.

## 4. Propuesta de valor aprobada (copy oficial)

Usa estos textos tal cual en la landing. No los reescribas.

**Título (máximo 2 frases):**
Se acabó dar vueltas buscando parqueo. Parquea cerca, seguro y llega a tiempo.

**Subtítulo (máximo 3 líneas):**
Para conductores de Piantini, Naco, Gazcue, Bella Vista y la Zona Colonial. Mira en la app dónde hay espacio, reserva y entra directo, con tu carro seguro y tu llave contigo.

**Bullets (exactamente 3):**
- **Cerca y sin dar vueltas:** 10 torres en 5 zonas y espacios libres en tiempo real, con reserva opcional.
- **Tu carro seguro:** torre automatizada con acceso controlado y cámaras. Nunca entregas la llave.
- **Pagas como te convenga:** membresía con tu banco o propia, tarjeta en la app, o entrada directa con efectivo o tarjeta.

**Imagen:** nunca decorativa. Debe mostrar la app con torres cercanas, espacios libres y el mensaje "Tu llave se queda contigo".

**Lema del logo:** Estaciona, paga, conecta.

## 5. Modelo de servicio

**Red:** 10 torres, 2 por zona, en 5 zonas: Piantini, Naco, Gazcue, Bella Vista y Zona Colonial. Reparto inicial parejo. Bella Vista no estuvo en la encuesta (demanda por medir).

**Tres formas de usar ParkLink:**
1. **Membresía:** con el beneficio de un banco en ciertas tarjetas, o con suscripción propia de ParkLink.
2. **Reserva por app:** el conductor reserva el espacio y paga con tarjeta dentro de la app.
3. **Entrada directa:** si hay disponibilidad, entra sin reserva y paga en efectivo y/o con tarjeta.

La app siempre muestra los espacios libres antes de llegar.

## 6. Marca y diseño

Logo: archivo `ParkLink_logo_transparente.png` (pin con una P, texto ParkLink, lema). Está pensado para fondos oscuros. Para fondo claro, la palabra "Park" debe ir en tinta oscura.

Paleta (tokens):
- Cian de marca: `#01CBDB`
- Cian oscuro (texto y botones sobre claro): `#008BA3`
- Tinta / negro: `#0A0F14`
- Cian suave (fondos de tarjetas): `#E6F6F9`
- Cian pálido (bullets, resaltados): `#CDEFF5`
- Gris texto secundario: `#5F6B76`
- Naranja de alerta o "supuesto": `#D9731A`
- Verde de disponibilidad: `#2E7D32` sobre `#DFF2E6`

Estilo: limpio, mucho espacio en blanco, tarjetas con esquinas redondeadas, un solo acento (cian). Fondo oscuro tinta para hero y pantallas de acceso. Mobile first.

Tipografía: usar una sans moderna del sistema o Inter. El documento académico usa Amasis MT Pro, pero el mockup no lo necesita.

**Dirección visual aprobada (nov 2026): "Señalética de infraestructura".** Tokens en `src/index.css`.
- Tipografía: Inter para texto y controles; Barlow Semi Condensed (`font-display`) para números, títulos y precios. Fuentes locales vía `@fontsource`, sin Google Fonts.
- Bordes con función: `rounded-plate` 4 px (estados, chips), `rounded-control` 8 px (botones, campos), `rounded-panel` 12 px (contenedores), `rounded-sheet` 16 px. Sin cápsulas salvo puntos de estado.
- Superficies planas con borde de 1 px `line`, sin sombras salvo lo que flota. Listas agrupadas con divisores en lugar de tarjetas sueltas.
- Botón principal en `brand-deep` (#00707F, contraste AA). El cian `brand` solo para marca, tu ubicación y la acción principal sobre fondo oscuro.
- Disponibilidad con `SpacesSign` (número grande y barra vertical del color del estado) y `OccupancyMeter` en el detalle.
- Sin etiquetas en mayúsculas espaciadas; etiquetas de sección en minúsculas normales.

## 7. Qué construir (alcance del mockup)

Aplicación web de una sola página, solo frontend, datos simulados. Dos partes:

### A. Landing (la "página de inicio" de la tarea)
Estructura obligatoria según la clase, de arriba abajo:
1. Barra superior: logo, links (Cómo funciona, Ubicaciones, Membresías) y botón "Descarga la app".
2. Título, subtítulo y los 3 bullets del punto 4. Botones: "Encuentra tu espacio" y "Ver ubicaciones".
3. A la derecha, la imagen funcional: tarjetas que muestran DESTINO, TORRES CERCA DE TI (con espacios libres) y TU LLAVE: "Se queda contigo". Marcar "Ejemplo ilustrativo".
4. Secciones cortas: Cómo funciona (3 formas de usar), Ubicaciones (5 zonas, 2 torres cada una), Membresías.

### B. App en marco de teléfono (flujo navegable)
Pantallas mínimas, con navegación real entre ellas:
1. **Inicio:** destino del conductor, lista de torres cercanas con espacios libres y tiempo a pie, mini mapa real de Santo Domingo en SVG, acercado al destino, con un radio de 10 min a pie (datos de OpenStreetMap embebidos, sin servicios de mapas externos).
2. **Detalle de torre:** disponibilidad, horario, cómo entrar, botones "Reservar" y "Entrar sin reserva".
3. **Reserva:** hora de llegada, vehículo, pago con tarjeta (formulario falso).
4. **Confirmación:** código QR de acceso simulado y el mensaje "Tu llave se queda contigo".
5. **Entrada directa:** pantalla estilo kiosco de la torre, con opciones de pago en efectivo o tarjeta. Solo se habilita si hay disponibilidad.
6. **Membresía:** dos opciones, "Con tu banco" y "Suscripción ParkLink". Precios de ejemplo, los mismos del modelo financiero (ver punto 8). Con membresía activa, la reserva no se cobra aparte: la pantalla de reserva muestra "Sin cargo" y no pide tarjeta.
   - **Con tu banco:** basta vincular. La cuenta y el medio de pago ya existen del lado del banco.
   - **Suscripción ParkLink** (`src/app/screens/Suscripcion.tsx`): dos pasos antes de activarla. Primero crear cuenta (nombre, cédula, correo, teléfono y contraseña), después la tarjeta con la que se cobra la mensualidad. Los dos formularios son falsos y lo dicen en pantalla.
7. **Perfil** (`src/app/screens/Perfil.tsx`): cuarta pestaña. Muestra la cuenta, el medio de pago y el estado de la membresía, y deja cambiar cada uno. Sin cuenta creada muestra un estado vacío que lleva a Membresía.

**Cuenta y pago (dic 2026).** Viven en el store aparte de la membresía (`cuenta` y `pago` en `src/app/store.tsx`, tipos `Cuenta` y `MedioPago`). Se puede tener cuenta sin suscripción, y cancelar la membresía no borra la cuenta. La cédula se valida por longitud (11 dígitos) y se formatea 000-0000000-0 con `formatoCedula`; no se comprueba el dígito verificador, porque es un mockup y rechazaría los datos de prueba.

Pantallas opcionales si queda tiempo: historial de recibos y perfil.

### Estados que debe mostrar el mockup
- Torre con espacios libres (verde), con pocos (naranja) y llena (gris). Si está llena, bloquear "Entrar sin reserva".
- Flujo completo: Inicio, Detalle, Reserva, Confirmación.

## 8. Datos simulados

Torres de ejemplo (nombres genéricos, sin direcciones reales):
- Piantini 1, Piantini 2
- Naco 1, Naco 2
- Gazcue 1, Gazcue 2
- Bella Vista 1, Bella Vista 2
- Zona Colonial 1, Zona Colonial 2

Cada torre: zona, espacios libres (número de ejemplo), capacidad, minutos a pie desde el destino de ejemplo. Los números son ilustrativos y deben rotularse como "ejemplo".

**Capacidad (dic 2026).** Las diez torres tienen 300 plazas (`CAPACIDAD` en `src/data/towers.ts`), igual que en el plan de negocio: 10 x 300 = 3,000 plazas en la red. Antes cada torre tenía una capacidad distinta y la red sumaba 980, que contradecía el modelo financiero. Los valores de `free` y el ruido de la simulación (`nextFree` en `src/app/store.tsx`, amplitud proporcional a la capacidad) están ajustados a esa escala, conservando los tres estados: con espacio, quedan pocos (5 o menos) y llena.

**Separación de las torres (dic 2026).** Las dos torres de cada zona están a lados opuestos del centro del sector, a unos 1.15 km una de la otra (925 m en la Zona Colonial, que es más pequeña). Con 300 plazas cada una no tendría sentido ponerlas a la vuelta de la esquina, pero tampoco tan lejos que ninguna quede a menos de diez minutos a pie del destino, que es la promesa del producto. Si vuelves a moverlas, comprueba que la torre más cercana al destino de ejemplo siga por debajo de los diez minutos a pie.

Precios: ParkLink no tiene precios definidos. Usa valores de ejemplo claramente marcados ("Precio de ejemplo"). Referencia de mercado, solo como contexto: parqueos formales en la Zona Colonial cobran RD$50 a RD$100 por hora y valet o parquero entre RD$100 y RD$200. Moneda: RD$.

**Precios de ejemplo del mockup (nov 2026).** Son los mismos del modelo financiero entregado en las actividades S09 y S10, para que la app y el plan digan lo mismo en la defensa. Están en `src/data/towers.ts`; no los repitas a mano en las pantallas.
- `EXAMPLE_RATE_PER_HOUR` = RD$100 por hora.
- `EXAMPLE_MEMBERSHIP_MONTHLY` = RD$3,100 al mes: suscripción ParkLink y membresía de banco sin beneficio premium, la paga el usuario.
- `EXAMPLE_BANK_PREMIUM_MONTHLY` = RD$2,500 al mes: tarjetas premium, lo cubre el banco y el usuario no paga.

## 9. Reglas de contenido (importante)

- Idioma: español de República Dominicana. Tono directo y cercano. Tutear.
- No inventar beneficios no validados. NO afirmar que ParkLink ahorra X minutos, ni que ya existen alianzas con bancos, ni que las torres están construidas.
- Todo dato de espacios, precios, bancos y ubicaciones debe llevar la etiqueta "Ejemplo" o "Ilustrativo". En la app esto se cumple con la franja fija "Simulación. Datos de ejemplo" más la marca discreta `ExampleTag` (punto y texto, sin borde) junto a cada dato.
- No usar guiones largos ni emojis en los textos de la interfaz.
- Los datos de la encuesta pueden citarse solo en una sección "Por qué ParkLink" y con la fuente: "Encuesta del equipo, 31 respuestas válidas, oct y nov de 2026".
- Accesibilidad: contraste suficiente, textos alternativos en imágenes, botones con etiqueta clara.

## 10. Sugerencia técnica

- React con Vite y TypeScript.
- Tailwind CSS con los tokens del punto 6 en la configuración.
- Enrutamiento simple (React Router) o estado local para el flujo de la app.
- Datos en un archivo local `src/data/towers.ts`.
- Sin dependencias de mapas ni de pagos.
- Mapa: SVG dibujado con datos reales de OpenStreetMap (calles, costa, río Ozama, parques), guardados en `src/data/cityMap.ts`. La app no llama a ningún servicio de mapas al correr. Se regenera desde la carpeta `scripts/map/` con `node tiles.mjs` y luego `node build.mjs ../../src/data/cityMap.ts`. No editar `cityMap.ts` a mano.
- Rutas: la red de calles (intersecciones, tramos, nombres y sentido de las vías) está en `src/data/roadGraph.ts`, generada con `node graph.mjs ../../src/data/roadGraph.ts` después de `tiles.mjs`. No editarla a mano. El cálculo de rutas en carro y a pie, con los pasos de la guía, está en `src/lib/route.ts` y corre dentro de la app.
- El mapa siempre debe mostrar el crédito "© OpenStreetMap" (licencia ODbL).
- Las torres están en coordenadas ilustrativas dentro de cada sector (`lat`/`lon` en `src/data/towers.ts`), no en direcciones reales, y deben seguir rotuladas como ilustrativas. Los tiempos a pie se calculan por calles reales a 80 m por minuto. Los tiempos en carro usan velocidades promedio ilustrativas por tipo de vía, más 1 min para entrar a la torre; deben rotularse como estimados de ejemplo, sin tráfico real. (La landing todavía usa la estimación anterior: distancia en línea recta más un 25 %.)

**App (nov 2026):** la app es la página principal (`#/`); la landing quedó en `#/sitio` sin cambios. En el celular ocupa toda la pantalla. En la computadora, `#/` es la presentación de la empresa (`src/pages/Company.tsx`: quiénes somos, el problema con datos de la encuesta, la solución problema contra respuesta, las tres formas de uso y el equipo) con la app en el marco de teléfono fijo a la derecha. Pestañas: Mapa, Mis reservas, Membresía. Estado compartido en `src/app/store.tsx`: disponibilidad en vivo simulada (cambia cada 3,5 s), tu ubicación (de ejemplo, elegida en el mapa o por GPS si estás dentro del área), destino, membresía y reservas. Mapa interactivo en `src/components/CityMap.tsx`.

**Dos entradas (nov 2026).** El mismo código genera dos páginas, configuradas en `vite.config.ts` con `base: './'` (rutas relativas, sirve en la raíz de un dominio o en una subcarpeta):
- `index.html` → `src/main.tsx` → `src/App.tsx`: el sitio. Presentación de la empresa en `#/` en computadora, landing en `#/sitio`, app a pantalla completa en celular.
- `app.html` → `src/app-entry.tsx` → `src/pages/AppOnly.tsx`: **solo la app**, sin landing ni presentación. A pantalla completa en celular; en computadora, el marco de teléfono centrado sobre fondo tinta. Es la que se comparte por QR al jurado. Acepta `#/torre/<id>`.

No dupliques pantallas ni datos entre las dos: comparten todo `src/app/` y `src/data/`.

Publicado en GitHub Pages: el sitio en https://gianmaperez.github.io/parklink/ y la app en https://gianmaperez.github.io/parklink/app.html (repositorio `gianmaperez/parklink`, código en `main`, sitio compilado en la rama `gh-pages`). Para actualizar: `npm run build` y `npm run publicar`. El enlace no cambia, así que el QR de la presentación sigue sirviendo. `npm run qr <enlace>` (`scripts/qr.mjs`, paquete `qrcode`) genera el QR real en `qr/`, sin servicios externos. Todo el detalle está en `PUBLICAR.md`.

**Ubicación en vivo (dic 2026).** Al abrir la app, antes del mapa, `src/app/LocationGate.tsx` explica para qué se usa la ubicación y la pide con un botón del usuario (no sola al cargar: así el permiso del navegador aparece de forma fiable y se entiende por qué se pide). El store (`src/app/store.tsx`) usa `watchPosition`, no `getCurrentPosition`, de modo que el punto sigue al conductor mientras la app está abierta; `pedirUbicacion()` y `usarEjemplo()` son la API. Los helpers están en `src/app/geo.ts`.
- La ubicación real sirve en todo el Gran Santo Domingo (ver "Mapa en dos niveles"). Fuera de esa caja se conserva la lectura real, se muestra a cuántos kilómetros está y se sigue con la ubicación de ejemplo.
- La API de geolocalización exige contexto seguro. El enlace publicado va por HTTPS y funciona; `abrir-celular.bat` sirve por `http://192.168...` y el navegador no entrega la ubicación. El estado `sin-https` lo explica en pantalla.
- En el mapa, cuando el GPS está activo, `CityMap` dibuja el halo de precisión (`userAccuracy`) y el punto late (`userLive`).

**Mapa en dos niveles (dic 2026).** El mapa embebido cubre el Gran Santo Domingo, de Los Alcarrizos a San Isidro y de la costa a Villa Mella (`MAP_BOUNDS` -70.06 a -69.74, 18.40 a 18.58), para poder calcular la ruta desde donde sea que esté el conductor. Para que los datos no se disparen, hay dos niveles de detalle, definidos en `scripts/map/area.mjs`:
- `NUCLEO`: las cinco zonas con torres. Todas las calles, incluidas las locales y peatonales.
- `AREA`: el resto del Gran Santo Domingo. Solo principales, secundarias, terciarias y enlaces.

La escala (`K`) es la misma de la versión anterior, así que el núcleo conserva su precisión y lo único que crece es el lienzo (3555 x 2109 en lugar de 1000 x 586).

Regenerar: `node tiles.mjs` (teselas del núcleo, API de OSM), `node metro.mjs` (vías principales del área, una sola consulta a Overpass, deja `metro.osm` sin versionar), y después `node graph.mjs ../../src/data/roadGraph.ts` y `node build.mjs ../../src/data/cityMap.ts`. Los dos generadores leen el área de `area.mjs`: no dupliques los límites.

Costo: `cityMap.ts` y `roadGraph.ts` pasaron de 381 KB a 659 KB de fuente, y el bundle de 232 KB a 338 KB comprimido. Es el precio de rutear desde toda la ciudad; conviene no ampliarlo más sin volver a medir.

**Navegación con GPS (dic 2026).** `src/app/screens/Navigate.tsx` tiene dos modos y elige solo:
- **En vivo**, cuando el GPS está activo: `projectOnRoute` (en `src/lib/route.ts`) proyecta la posición real sobre la ruta y devuelve metros recorridos y desvío. El avance nunca retrocede, para que un rebote del GPS no mueva la guía hacia atrás. El punto se pega a la calle mientras sigues la ruta y muestra tu posición real si te saliste. Si el desvío supera `DESVIO_MAX_M` (45 m) durante 2,5 s, la ruta se recalcula desde donde estás y se cuenta el recálculo. Se llega con `LLEGADA_M` (35 m) de la torre. El rumbo sale de `coords.heading` cuando hay movimiento y, si no, de la dirección de la ruta; el tiempo restante usa `coords.speed` cuando supera 1,5 m/s.
- **Demo**, sin GPS: el recorrido se anima en 40 segundos con pausa y reanudación. Es el modo que ve el jurado si no da permiso o si no está en el área, y la barra inferior lo dice ("recorrido simulado" frente a "siguiendo tu GPS").

**Celular (nov 2026).** `index.html` lleva `viewport-fit=cover`, `theme-color`, metadatos de "agregar a pantalla de inicio" y `public/manifest.webmanifest`. Las clases `safe-top`, `safe-bottom` y `safe-x` de `src/index.css` aplican `env(safe-area-inset-*)`: la franja "Simulación. Datos de ejemplo" usa `safe-top` y las pantallas sin pestañas (kiosco y navegación) usan `safe-bottom`. Los campos de formulario van a 16 px como mínimo, porque por debajo de eso iOS Safari acerca la pantalla al enfocarlos. El cuerpo desactiva el rebote del scroll y el resaltado al tocar. Para probar: `npm run dev` y el navegador a 375x812 y a 320x568.
- Estructura sugerida:
  - `src/pages/Landing.tsx`
  - `src/app/PhoneFrame.tsx`
  - `src/app/screens/` (Home, TowerDetail, Reserve, Confirm, DirectEntry, Membership)
  - `src/data/towers.ts`
  - `public/assets/` (logo)

## 11. Criterios de aceptación

- La landing respeta la estructura título, subtítulo, 3 bullets e imagen funcional, con el copy exacto del punto 4.
- El flujo Inicio, Detalle, Reserva, Confirmación funciona de principio a fin.
- Se ven los tres estados de disponibilidad y el bloqueo de entrada directa cuando la torre está llena.
- Las tres formas de uso (membresía, reserva por app, entrada directa) están explicadas dentro del mockup.
- Se ve bien en teléfono y en escritorio.
- Todo número ilustrativo está rotulado.

## 12. Cómo trabajar

1. Primero propón un plan corto (pantallas, componentes, estructura de carpetas) y espera confirmación.
2. Luego crea el proyecto y construye la landing.
3. Después construye el flujo de la app, pantalla por pantalla.
4. Al terminar cada bloque, corre la app y revisa que no haya errores en consola.
5. No agregues funciones que no estén en este documento sin preguntar.

## 13. Primer mensaje sugerido para Claude Code

> Lee CLAUDE.md. Propón un plan para construir el mockup de ParkLink (landing y flujo de app en marco de teléfono) con React, Vite, TypeScript y Tailwind. No escribas código hasta que yo apruebe el plan.
