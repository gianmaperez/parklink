import type { ReactNode } from 'react'
import { Logo } from '../components/Logo'
import { IconBank, IconCard, IconCash, IconClock, IconKey, IconMap, IconPin, IconShield, IconStar } from '../components/Icons'
import { ExampleTag } from '../components/ui'
import { ZONES } from '../data/towers'

/**
 * Presentación de la empresa en la computadora: quiénes somos, el problema y cómo lo resolvemos.
 * El teléfono con la app navegable se mantiene a la derecha, fijo mientras se lee.
 */
export function Company({ appSlot }: { appSlot: ReactNode }) {
  return (
    <div className="min-h-[100dvh] bg-ink text-white">
      <TopBar />
      {/* Un solo teléfono: debajo del hero en pantallas medianas, fijo a la derecha en escritorio. */}
      <main className="mx-auto grid w-full max-w-6xl gap-x-16 px-6 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <Hero />
        </div>
        <aside aria-label="Ejemplo de la app ParkLink" className="pb-14 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pb-0">
          <div className="flex flex-col items-center gap-4 lg:sticky lg:top-20 lg:py-10">
            {appSlot}
            <AppCaption />
          </div>
        </aside>
        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          <Problem />
          <Solution />
          <Model />
          <About />
        </div>
      </main>
      <Footer />
    </div>
  )
}

const NAV = [
  { href: '#problema', label: 'El problema' },
  { href: '#solucion', label: 'La solución' },
  { href: '#modelo', label: 'Cómo funciona' },
  { href: '#nosotros', label: 'Nosotros' },
]

function TopBar() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-6">
        <a href="#empresa" aria-label="ParkLink, ir al inicio">
          <Logo tone="dark" />
        </a>
        <nav aria-label="Principal" className="hidden items-center gap-7 md:flex">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="text-sm font-medium text-white/75 transition-colors hover:text-white">
              {n.label}
            </a>
          ))}
        </nav>
        <a
          href="#/sitio"
          className="inline-flex min-h-10 items-center rounded-control border border-white/30 px-4 text-sm font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/5"
        >
          Ver sitio web
        </a>
      </div>
    </header>
  )
}

function AppCaption() {
  return (
    <div className="max-w-[330px] text-center">
      <p className="text-sm font-semibold text-white">Así funciona ParkLink. Pruébalo aquí.</p>
      <p className="mt-1 text-xs leading-relaxed text-white/60">
        Toca una torre en el mapa, mira los espacios libres en vivo y sigue la ruta hasta la entrada.
      </p>
      <p className="mt-2">
        <ExampleTag tone="dark">Simulación. Datos de ejemplo. Mapa © OpenStreetMap.</ExampleTag>
      </p>
    </div>
  )
}

function Hero() {
  return (
    <section id="empresa" className="scroll-mt-20 py-14 lg:py-20">
      <p className="text-sm font-semibold text-brand">ParkLink, Santo Domingo</p>
      <h1 className="mt-3 font-display text-5xl font-bold leading-[1.0] sm:text-6xl">
        Resolvemos el parqueo en las zonas donde más cuesta encontrarlo.
      </h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">
        ParkLink es una red de torres de parqueo automatizadas conectadas a una app. Antes de salir ya sabes dónde hay espacio,
        llegas directo y tu carro queda seguro, con tu llave en tu bolsillo.
      </p>

      <dl className="mt-10 grid max-w-xl grid-cols-3 divide-x divide-white/10 border-y border-white/10">
        {[
          ['10', 'torres en la red'],
          ['5', 'zonas de la ciudad'],
          ['1', 'app para todo'],
        ].map(([n, d]) => (
          <div key={d} className="py-4 pl-4 first:pl-0">
            <dt className="sr-only">{d}</dt>
            <dd>
              <span className="block font-display text-4xl font-bold text-brand">{n}</span>
              <span className="text-sm text-white/70">{d}</span>
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href="#solucion"
          className="inline-flex min-h-12 items-center justify-center rounded-control bg-brand px-5 text-[15px] font-semibold text-ink transition-colors hover:bg-[#2ad7e4]"
        >
          Conoce la solución
        </a>
        <a
          href="#problema"
          className="inline-flex min-h-12 items-center justify-center rounded-control border border-white/30 px-5 text-[15px] font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/5"
        >
          Por qué existimos
        </a>
      </div>
    </section>
  )
}

function Heading({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div>
      <p className="text-sm font-semibold text-brand">{eyebrow}</p>
      <h2 id={id} className="mt-2 font-display text-4xl font-bold leading-[1.05]">
        {title}
      </h2>
      {children && <p className="mt-3 max-w-xl leading-relaxed text-white/70">{children}</p>}
    </div>
  )
}

/** Única sección donde se citan los datos de la encuesta, con su fuente. */
function Problem() {
  const stats = [
    { n: '25', of: '31', d: 'batallaron para parquear la última vez.' },
    { n: '19', of: '25', d: 'de ellos llegaron tarde a su destino.' },
    { n: '15', of: '31', d: 'dejaron de ir en carro por el parqueo.' },
    { n: '10', of: '31', d: 'han sufrido daños o robos en su carro.' },
  ]
  return (
    <section aria-labelledby="problema" className="scroll-mt-20 border-t border-white/10 py-16">
      <Heading id="problema" eyebrow="Por qué ParkLink" title="Parquear en Santo Domingo cuesta tiempo y tranquilidad">
        En Piantini, Naco, Gazcue y la Zona Colonial, ir en carro significa dar vueltas, llegar tarde y dejarle la llave a un
        desconocido. Lo preguntamos a conductores que van a estas zonas cada semana.
      </Heading>
      <ul className="mt-8 grid overflow-hidden rounded-panel border border-white/10 sm:grid-cols-2 [&>li]:border-white/10 [&>li:not(:first-child)]:border-t sm:[&>li:nth-child(2)]:border-t-0 sm:[&>li:nth-child(even)]:border-l">
        {stats.map((s) => (
          <li key={s.d} className="p-5">
            <p className="font-display">
              <span className="text-5xl font-bold text-brand">{s.n}</span>
              <span className="ml-1.5 text-xl font-semibold text-white/55">de {s.of}</span>
            </p>
            <p className="mt-1 text-sm leading-relaxed text-white/80">{s.d}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs leading-relaxed text-white/50">
        Fuente: Encuesta del equipo, 31 respuestas válidas, oct y nov de 2026. Muestra de conveniencia, 18 de 31 menores de 25
        años. Además, 29 de 31 le dejan la llave a parqueros o valets al menos a veces.
      </p>
    </section>
  )
}

function Solution() {
  const rows = [
    {
      icon: IconMap,
      pain: 'Das vueltas sin saber dónde hay espacio.',
      fix: 'La app te muestra las torres cercanas y sus espacios libres antes de llegar.',
    },
    {
      icon: IconClock,
      pain: 'Llegas tarde por buscar dónde dejar el carro.',
      fix: 'Vas directo a la torre con la ruta por calles reales. Si quieres, reservas.',
    },
    {
      icon: IconKey,
      pain: 'Le entregas la llave a un parquero o valet.',
      fix: 'Dejas el carro en la plataforma de la torre y te quedas con tu llave.',
    },
    {
      icon: IconShield,
      pain: 'Te preocupan los daños y los robos.',
      fix: 'Torre automatizada con acceso controlado y cámaras.',
    },
  ]
  return (
    <section aria-labelledby="solucion" className="scroll-mt-20 border-t border-white/10 py-16">
      <Heading id="solucion" eyebrow="Nuestra solución" title="Torres automatizadas y una app que te dice dónde ir">
        Cada problema que nos contaron tiene una respuesta concreta en ParkLink.
      </Heading>
      <div className="mt-8 overflow-hidden rounded-panel border border-white/10">
        <div className="hidden grid-cols-2 border-b border-white/10 bg-ink-2 text-xs font-semibold text-white/55 sm:grid">
          <p className="px-5 py-2.5">Hoy</p>
          <p className="border-l border-white/10 px-5 py-2.5">Con ParkLink</p>
        </div>
        <ul className="divide-y divide-white/10">
          {rows.map(({ icon: Icon, pain, fix }) => (
            <li key={pain} className="grid sm:grid-cols-2">
              <p className="px-5 pt-4 text-sm leading-relaxed text-white/60 sm:py-4">
                <span className="sr-only">Hoy: </span>
                {pain}
              </p>
              <p className="flex gap-3 px-5 pt-2 pb-4 text-sm leading-relaxed text-white sm:border-l sm:border-white/10 sm:py-4">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>
                  <span className="sr-only">Con ParkLink: </span>
                  {fix}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 rounded-panel bg-ink-2 p-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 font-semibold">
            <IconPin className="h-4 w-4 text-brand" />
            Dónde vamos a estar
          </h3>
          <ExampleTag tone="dark">Propuesta</ExampleTag>
        </div>
        <ul className="mt-3 flex flex-wrap gap-2">
          {ZONES.map((z) => (
            <li key={z} className="rounded-plate border border-white/15 px-2.5 py-1 text-sm text-white/85">
              {z} <span className="text-white/50">· 2 torres</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-white/50">Las torres son una propuesta y aún no están construidas. Bella Vista: demanda por medir.</p>
      </div>
    </section>
  )
}

function Model() {
  const ways = [
    { icon: IconStar, title: 'Membresía', text: 'Con el beneficio de tu banco en ciertas tarjetas o con una suscripción propia de ParkLink.' },
    { icon: IconCard, title: 'Reserva por app', text: 'Eliges torre y hora de llegada, pagas con tarjeta y recibes tu código de acceso.' },
    { icon: IconCash, title: 'Entrada directa', text: 'Si hay espacio, entras sin reservar y pagas en el kiosco con efectivo o tarjeta.' },
  ]
  return (
    <section aria-labelledby="modelo" className="scroll-mt-20 border-t border-white/10 py-16">
      <Heading id="modelo" eyebrow="Cómo funciona" title="Tres formas de usar ParkLink">
        Reservar es opcional. La app siempre te muestra los espacios libres antes de llegar.
      </Heading>
      <div className="mt-8 grid divide-y divide-white/10 overflow-hidden rounded-panel border border-white/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {ways.map(({ icon: Icon, title, text }) => (
          <article key={title} className="p-5">
            <Icon className="h-5 w-5 text-brand" />
            <h3 className="mt-3 font-display text-2xl font-semibold">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-white/70">{text}</p>
          </article>
        ))}
      </div>
      <p className="mt-4 flex items-start gap-2 text-xs text-white/50">
        <IconBank className="h-4 w-4 shrink-0" />
        Las alianzas con bancos están por definir. Los precios que ves son de ejemplo, los mismos del modelo financiero del plan.
      </p>
    </section>
  )
}

function About() {
  return (
    <section aria-labelledby="nosotros" className="scroll-mt-20 border-t border-white/10 py-16">
      <Heading id="nosotros" eyebrow="Nosotros" title="Estaciona, paga, conecta" />
      <div className="mt-6 grid gap-8 sm:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4 leading-relaxed text-white/75">
          <p>
            Nuestra misión es que ir en carro a las zonas más concurridas de Santo Domingo vuelva a ser simple: llegar cerca,
            sentirse seguro y llegar a tiempo.
          </p>
          <p>
            ParkLink nace en BARNA Management School, dentro del curso Plan de Negocios para Emprendedores, a partir de una
            encuesta a conductores que van a estas zonas cada semana.
          </p>
        </div>
        <div className="rounded-panel border border-white/10 p-5">
          <h3 className="text-sm font-semibold text-white/60">Equipo fundador</h3>
          <ul className="mt-3 divide-y divide-white/10">
            {['Edgar De León', 'Gianmarco Pérez', 'Oscar Franco Figueroa'].map((n) => (
              <li key={n} className="py-2.5 font-display text-xl font-semibold">
                {n}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <Logo tone="dark" tagline />
        <div className="text-sm text-white/60 sm:text-right">
          <p>Proyecto académico, BARNA Management School.</p>
          <p className="mt-1 text-white/45">Mockup sin servicio real. Datos, precios y ubicaciones de ejemplo.</p>
        </div>
      </div>
    </footer>
  )
}
