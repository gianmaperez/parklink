# ParkLink: contexto del proyecto para construir el mockup

Este archivo es el contexto base. Léelo completo antes de escribir código. Colócalo en la raíz del repositorio como `CLAUDE.md`.

## 1. Qué es ParkLink

ParkLink es una red de torres de parqueo automatizadas en Santo Domingo, República Dominicana, con una app que muestra los espacios libres antes de llegar. El conductor puede reservar, pagar y entrar a la torre sin entregar la llave a nadie.

Es un proyecto académico de BARNA Management School (curso Plan de Negocios para Emprendedores, profesora Leslie Aguirre). El mockup es una representación visual de la idea. No hay backend real, ni pagos reales, ni mapas de terceros.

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
1. **Inicio:** destino del conductor, lista de torres cercanas con espacios libres y tiempo a pie, mini mapa esquemático (SVG, no usar mapas externos).
2. **Detalle de torre:** disponibilidad, horario, cómo entrar, botones "Reservar" y "Entrar sin reserva".
3. **Reserva:** hora de llegada, vehículo, pago con tarjeta (formulario falso).
4. **Confirmación:** código QR de acceso simulado y el mensaje "Tu llave se queda contigo".
5. **Entrada directa:** pantalla estilo kiosco de la torre, con opciones de pago en efectivo o tarjeta. Solo se habilita si hay disponibilidad.
6. **Membresía:** dos opciones, "Con tu banco" y "Suscripción ParkLink". Sin precios reales.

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

Precios: ParkLink no tiene precios definidos. Usa valores de ejemplo claramente marcados ("Precio de ejemplo"). Referencia de mercado, solo como contexto: parqueos formales en la Zona Colonial cobran RD$50 a RD$100 por hora y valet o parquero entre RD$100 y RD$200. Moneda: RD$.

## 9. Reglas de contenido (importante)

- Idioma: español de República Dominicana. Tono directo y cercano. Tutear.
- No inventar beneficios no validados. NO afirmar que ParkLink ahorra X minutos, ni que ya existen alianzas con bancos, ni que las torres están construidas.
- Todo dato de espacios, precios, bancos y ubicaciones debe llevar la etiqueta "Ejemplo" o "Ilustrativo".
- No usar guiones largos ni emojis en los textos de la interfaz.
- Los datos de la encuesta pueden citarse solo en una sección "Por qué ParkLink" y con la fuente: "Encuesta del equipo, 31 respuestas válidas, oct y nov de 2026".
- Accesibilidad: contraste suficiente, textos alternativos en imágenes, botones con etiqueta clara.

## 10. Sugerencia técnica

- React con Vite y TypeScript.
- Tailwind CSS con los tokens del punto 6 en la configuración.
- Enrutamiento simple (React Router) o estado local para el flujo de la app.
- Datos en un archivo local `src/data/towers.ts`.
- Sin dependencias de mapas ni de pagos. Mapa esquemático en SVG.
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
