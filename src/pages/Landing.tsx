import { useState } from 'react'
import { Logo, LogoMark } from '../components/Logo'
import { MiniMap } from '../components/MiniMap'
import {
  IconBank,
  IconCamera,
  IconCar,
  IconCard,
  IconCash,
  IconKey,
  IconPin,
  IconShield,
  IconStar,
  IconWalk,
} from '../components/Icons'
import { AssumptionNote, Button, ExampleTag, SectionHeading, SpacesSign, StatusLegend } from '../components/ui'
import {
  DESTINATIONS,
  EXAMPLE_BANK_PREMIUM_MONTHLY,
  EXAMPLE_MEMBERSHIP_MONTHLY,
  TOWERS,
  ZONES,
  formatRD,
  towersNear,
  travelFrom,
} from '../data/towers'

interface LandingProps {
  onOpenApp: (towerId?: string) => void
  appSlot: React.ReactNode
}

const NAV = [
  { href: '#como-funciona', label: 'Cómo funciona' },
  { href: '#ubicaciones', label: 'Ubicaciones' },
  { href: '#membresias', label: 'Membresías' },
]

export function Landing({ onOpenApp, appSlot }: LandingProps) {
  return (
    <>
      <TopBar onOpenApp={onOpenApp} />
      <main>
        <Hero onOpenApp={onOpenApp} />
        <HowItWorks />
        <Locations onOpenApp={onOpenApp} />
        <Memberships />
        <section id="app" className="scroll-mt-20 bg-ink py-16 text-white sm:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_auto]">
            <div className="max-w-xl">
              <SectionHeading tone="dark" eyebrow="Prueba la app" title="Así se ve ParkLink en tu teléfono">
                Elige tu destino, mira qué torres tienen espacio, reserva o entra directo. Es un mockup navegable: los datos,
                precios y pagos son de ejemplo y no se cobra nada.
              </SectionHeading>
              <ol className="mt-8 divide-y divide-white/10 border-y border-white/10 text-sm text-white/85">
                {[
                  'Inicio: tu destino y las torres cerca, con espacios libres y tiempo a pie.',
                  'Detalle: disponibilidad, horario y cómo entrar.',
                  'Reserva y pago con tarjeta dentro de la app.',
                  'Confirmación con tu código QR de acceso.',
                  'Entrada directa en el kiosco, si hay espacio.',
                ].map((s, i) => (
                  <li key={s} className="flex items-baseline gap-4 py-3">
                    <span className="w-5 shrink-0 font-display text-lg font-bold text-brand">{i + 1}</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-6">
                <StatusLegend tone="dark" />
              </div>
            </div>
            <div className="flex justify-center">{appSlot}</div>
          </div>
        </section>
        <WhyParkLink />
      </main>
      <Footer />
    </>
  )
}

function TopBar({ onOpenApp }: { onOpenApp: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#inicio" aria-label="ParkLink, ir al inicio">
          <Logo tone="dark" />
        </a>
        <nav aria-label="Principal" className="hidden items-center gap-8 md:flex">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="text-sm font-medium text-white/75 transition-colors hover:text-white">
              {n.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Button variant="brand" className="!min-h-10 !px-4 text-sm" onClick={() => onOpenApp()}>
            Descarga la app
          </Button>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-control text-white hover:bg-white/10 md:hidden"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Principal móvil" className="border-t border-white/10 px-4 pb-4 md:hidden">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="block border-b border-white/10 py-3 text-base font-medium text-white/90">
              {n.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}

function Hero({ onOpenApp }: { onOpenApp: () => void }) {
  const bullets = [
    {
      icon: IconPin,
      title: 'Cerca y sin dar vueltas:',
      text: '10 torres en 5 zonas y espacios libres en tiempo real, con reserva opcional.',
    },
    {
      icon: IconShield,
      title: 'Tu carro seguro:',
      text: 'torre automatizada con acceso controlado y cámaras. Nunca entregas la llave.',
    },
    {
      icon: IconCard,
      title: 'Pagas como te convenga:',
      text: 'membresía con tu banco o propia, tarjeta en la app, o entrada directa con efectivo o tarjeta.',
    },
  ]
  return (
    <section id="inicio" className="relative overflow-hidden bg-ink text-white">
      {/* Retícula de calles muy tenue: contexto urbano sin decoración de degradado. */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:56px_56px] [mask-image:linear-gradient(to_left,black,transparent_70%)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-14">
        <div>
          <h1 className="font-display text-[2.6rem] font-bold leading-[0.98] sm:text-6xl lg:text-[3.6rem]">
            Se acabó dar vueltas buscando parqueo. <span className="text-brand">Parquea cerca, seguro y llega a tiempo.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/75">
            Para conductores de Piantini, Naco, Gazcue, Bella Vista y la Zona Colonial. Mira en la app dónde hay espacio,
            reserva y entra directo, con tu carro seguro y tu llave contigo.
          </p>
          <ul className="mt-6 max-w-xl divide-y divide-white/10 border-y border-white/10">
            {bullets.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4 py-3.5">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                <p className="leading-relaxed text-white/80">
                  <strong className="font-semibold text-white">{title}</strong> {text}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button variant="brand" onClick={() => onOpenApp()}>
              Encuentra tu espacio
            </Button>
            <a
              href="#ubicaciones"
              className="inline-flex min-h-12 items-center justify-center rounded-control border border-white/30 px-5 text-[15px] font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/5"
            >
              Ver ubicaciones
            </a>
          </div>
        </div>
        <HeroVisual />
      </div>
    </section>
  )
}

/** Imagen funcional: la app real (Inicio) con destino, torres cercanas y el mensaje de la llave. */
function HeroVisual() {
  const zone = 'Piantini' as const
  const near = towersNear(zone)
  const list = [...near.filter((t) => t.free > 0), ...near.filter((t) => t.free === 0)].slice(0, 3)
  return (
    <figure className="relative mx-auto w-full max-w-[440px] pb-10 sm:pb-6">
      <div
        className="relative mx-auto w-[300px] rounded-[2.5rem] border border-white/15 bg-[#05080b] p-2 shadow-2xl shadow-black/50 sm:w-[330px]"
        role="group"
        aria-label="Vista de ejemplo de la app ParkLink: destino en Piantini, mapa con radio de 10 minutos a pie, torres cercanas con espacios libres y tu llave se queda contigo"
      >
        <div className="overflow-hidden rounded-[2rem] bg-surface text-ink">
          <div className="flex h-8 items-center justify-between px-6 text-[11px] font-semibold" aria-hidden="true">
            <span>9:41</span>
            <span className="h-4 w-20 rounded-full bg-[#05080b]" />
            <span className="w-6" />
          </div>
          <div className="space-y-3 px-3 pb-4">
            <div className="flex items-center gap-1.5 px-1">
              <LogoMark className="h-5 w-4" />
              <p className="text-sm font-extrabold tracking-tight">
                Park<span className="text-brand-dark">Link</span>
              </p>
            </div>
            <div className="overflow-hidden rounded-panel border border-line bg-white">
              <div className="px-3 py-2">
                <p className="text-[11px] font-semibold text-muted">Tu destino</p>
                <p className="flex items-center gap-1.5 font-display text-base font-semibold">
                  <IconPin className="h-4 w-4 text-brand-dark" />
                  {DESTINATIONS[zone].label}
                </p>
              </div>
              <div className="border-t border-line">
                <MiniMap mode="zoom" pxWidth={300} destination={zone} />
              </div>
            </div>
            <ul className="divide-y divide-line overflow-hidden rounded-panel border border-line bg-white">
              {list.map((t) => {
                const tr = travelFrom(zone, t)
                return (
                  <li key={t.id} className="flex items-center gap-2 px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">{t.name}</p>
                      <p className="flex items-center gap-1 text-[11px] text-muted">
                        {tr.mode === 'walk' ? <IconWalk className="h-3.5 w-3.5" /> : <IconCar className="h-3.5 w-3.5" />}
                        <span className="font-display text-[13px] font-semibold text-ink">{tr.minutes} min</span>
                        {tr.mode === 'walk' ? 'a pie' : 'en carro'}
                      </p>
                    </div>
                    <SpacesSign tower={t} />
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>

      {/* Tarjeta flotante con el mensaje clave de seguridad */}
      <div className="absolute bottom-0 left-0 right-0 mx-auto flex w-[280px] items-center gap-3 rounded-panel bg-brand p-3.5 text-ink shadow-xl shadow-black/40 sm:left-auto sm:right-0 sm:mx-0">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-ink text-brand">
          <IconKey className="h-5 w-5" />
        </span>
        <div>
          <p className="text-[11px] font-semibold text-ink/70">Tu llave</p>
          <p className="font-display text-xl font-bold leading-tight">Se queda contigo</p>
        </div>
      </div>

      <figcaption className="absolute -bottom-8 left-0 right-0 text-center sm:-bottom-10">
        <ExampleTag tone="dark">Ejemplo ilustrativo. Espacios y tiempos de ejemplo.</ExampleTag>
      </figcaption>
    </figure>
  )
}

function HowItWorks() {
  const ways = [
    {
      icon: IconStar,
      title: 'Membresía',
      text: 'Con el beneficio de un banco en ciertas tarjetas, o con una suscripción propia de ParkLink. Llegas y entras.',
    },
    {
      icon: IconCard,
      title: 'Reserva por app',
      text: 'Eliges la torre y tu hora de llegada, pagas con tarjeta en la app y recibes tu código de acceso.',
    },
    {
      icon: IconCash,
      title: 'Entrada directa',
      text: 'Si la torre tiene espacio, entras sin reservar y pagas en el kiosco con efectivo o tarjeta.',
    },
  ]
  const steps = [
    { icon: IconPin, t: 'Llegas', d: 'Escaneas tu código o usas el kiosco en la entrada de la torre.' },
    { icon: IconKey, t: 'Dejas el carro', d: 'Lo dejas en la plataforma, apagas y te bajas con tu llave.' },
    { icon: IconCamera, t: 'La torre lo guarda', d: 'Acceso controlado y cámaras. Para salir, la torre te lo entrega.' },
  ]
  return (
    <section id="como-funciona" className="scroll-mt-20 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow="Cómo funciona" title="Tres formas de usar ParkLink">
          La app siempre te muestra los espacios libres antes de llegar. Reservar es opcional.
        </SectionHeading>

        {/* Tres alternativas, no una secuencia: columnas iguales sin numeración. */}
        <div className="mt-10 grid divide-y divide-line overflow-hidden rounded-panel border border-line md:grid-cols-3 md:divide-x md:divide-y-0">
          {ways.map(({ icon: Icon, title, text }) => (
            <article key={title} className="p-6 sm:p-7">
              <Icon className="h-6 w-6 text-brand-dark" />
              <h3 className="mt-4 font-display text-2xl font-semibold">{title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{text}</p>
            </article>
          ))}
        </div>

        {/* Esto sí es una secuencia: se numera. */}
        <div className="mt-6 rounded-panel bg-surface p-6 sm:p-8">
          <h3 className="text-sm font-semibold text-muted">Al llegar a la torre</h3>
          <ol className="mt-4 grid gap-6 sm:grid-cols-3">
            {steps.map(({ icon: Icon, t, d }, i) => (
              <li key={t} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-plate bg-ink font-display text-sm font-semibold text-white">{i + 1}</span>
                <div>
                  <p className="flex items-center gap-2 font-semibold">
                    {t}
                    <Icon className="h-4 w-4 text-brand-dark" />
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

function Locations({ onOpenApp }: { onOpenApp: (towerId?: string) => void }) {
  return (
    <section id="ubicaciones" className="scroll-mt-20 border-y border-line bg-surface py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading eyebrow="Ubicaciones" title="10 torres en 5 zonas">
            Dos torres por zona. Ubicaciones y espacios libres de ejemplo, sin direcciones reales.
          </SectionHeading>
          <StatusLegend />
        </div>

        <div className="mt-10 overflow-hidden rounded-panel border border-line bg-white">
          <MiniMap pxWidth={1100} onSelect={(id) => onOpenApp(id)} />
          <p className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-xs text-muted">
            <span>Mapa real de Santo Domingo. Las torres están en puntos ilustrativos, sin direcciones reales. Toca una para verla en la app.</span>
            <ExampleTag>Ilustrativo</ExampleTag>
          </p>
          <ul className="grid grid-cols-2 border-t border-line lg:grid-cols-5">
            {ZONES.map((z, zi) => {
              const towers = TOWERS.filter((t) => t.zone === z)
              return (
                <li
                  key={z}
                  className={`border-line p-3 sm:p-4 ${zi % 2 === 1 ? 'border-l' : ''} ${zi >= 2 ? 'border-t lg:border-t-0' : ''} ${zi > 0 ? 'lg:border-l' : ''} ${zi === 4 ? 'col-span-2 lg:col-span-1' : ''}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <h3 className="font-display text-lg font-semibold">{z}</h3>
                    {z === 'Bella Vista' && (
                      <span className="rounded-plate bg-warn-bg px-1.5 py-0.5 text-[11px] font-semibold text-warn-ink">Demanda por medir</span>
                    )}
                  </div>
                  <ul className="mt-2 space-y-1">
                    {towers.map((t) => (
                      <li key={t.id}>
                        <button
                          type="button"
                          onClick={() => onOpenApp(t.id)}
                          className="flex w-full items-center justify-between gap-2 rounded-control px-1.5 py-1.5 sm:px-2 text-left text-sm transition-colors hover:bg-surface"
                          aria-label={`Ver ${t.name} en la app`}
                        >
                          <span className="whitespace-nowrap font-medium">{t.name}</span>
                          <ZoneCount free={t.free} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </li>
              )
            })}
          </ul>
        </div>
        <p className="mt-4 text-xs text-muted">Espacios libres de ejemplo. Las torres son una propuesta y aún no están construidas.</p>
      </div>
    </section>
  )
}

/** Conteo compacto para la lista de zonas. */
function ZoneCount({ free }: { free: number }) {
  const cls = free === 0 ? 'text-full' : free <= 5 ? 'text-warn-ink' : 'text-ok'
  const bar = free === 0 ? 'bg-full' : free <= 5 ? 'bg-warn' : 'bg-ok'
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold ${cls}`}>
      <span className={`h-3.5 w-[3px] rounded-full ${bar}`} aria-hidden="true" />
      {free === 0 ? 'Llena' : (
        <>
          <span className="font-display text-base font-bold">{free}</span> <span className="sr-only sm:not-sr-only">libres</span>
        </>
      )}
    </span>
  )
}

function Memberships() {
  return (
    <section id="membresias" className="scroll-mt-20 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow="Membresías" title="Entra sin pagar cada vez">
          Dos caminos para parquear con membresía. Los precios son de ejemplo y las condiciones están por definir.
        </SectionHeading>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <article className="flex flex-col rounded-panel border border-line p-6 sm:p-8">
            <IconBank className="h-6 w-6 text-brand-dark" />
            <h3 className="mt-4 font-display text-2xl font-semibold">Con tu banco</h3>
            <p className="mt-2 leading-relaxed text-muted">
              Si tu tarjeta tiene el beneficio, la vinculas en la app y parqueas con tu membresía.
            </p>
            <ul className="mt-5 divide-y divide-line border-y border-line text-sm">
              <li className="flex gap-2 py-2.5"><Check /> Beneficio en ciertas tarjetas</li>
              <li className="flex gap-2 py-2.5"><Check /> Lo activas desde la app</li>
            </ul>
            <p className="mt-5 text-sm text-muted">
              Precio: <span className="font-display text-base font-semibold text-ink">{formatRD(EXAMPLE_BANK_PREMIUM_MONTHLY)}</span> al mes
              que cubre el banco en tarjetas premium, o <span className="font-display text-base font-semibold text-ink">{formatRD(EXAMPLE_MEMBERSHIP_MONTHLY)}</span> al mes
              en las demás tarjetas. <ExampleTag>Precios de ejemplo</ExampleTag>
            </p>
            <div className="mt-5">
              <AssumptionNote>Las alianzas con bancos están por definir. Todavía no hay bancos confirmados.</AssumptionNote>
            </div>
          </article>
          <article className="flex flex-col rounded-panel bg-ink p-6 text-white sm:p-8">
            <IconStar className="h-6 w-6 text-brand" />
            <h3 className="mt-4 font-display text-2xl font-semibold">Suscripción ParkLink</h3>
            <p className="mt-2 leading-relaxed text-white/75">
              Una membresía propia de ParkLink para quienes van en carro a estas zonas cada semana.
            </p>
            <ul className="mt-5 divide-y divide-white/10 border-y border-white/10 text-sm text-white/90">
              <li className="flex gap-2 py-2.5"><Check dark /> Pago recurrente con tarjeta</li>
              <li className="flex gap-2 py-2.5"><Check dark /> Úsala en las 10 torres</li>
            </ul>
            <p className="mt-5 text-sm text-white/65">
              Precio: <span className="font-display text-base font-semibold text-white">{formatRD(EXAMPLE_MEMBERSHIP_MONTHLY)}</span> al mes{' '}
              <ExampleTag tone="dark">Precio de ejemplo</ExampleTag>
            </p>
          </article>
        </div>
      </div>
    </section>
  )
}

function Check({ dark = false }: { dark?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? 'text-brand' : 'text-brand-dark'}`} fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <path d="m5 12 5 5 9-10" />
    </svg>
  )
}

function WhyParkLink() {
  const stats = [
    { n: '25', of: '31', d: 'batallaron para parquear la última vez.' },
    { n: '19', of: '25', d: 'de quienes batallaron llegaron tarde.' },
    { n: '15', of: '31', d: 'dejaron de ir en carro por el parqueo.' },
    { n: '29', of: '31', d: 'le dejan la llave a parqueros o valets al menos a veces.' },
    { n: '10', of: '31', d: 'han sufrido daños o robos.' },
  ]
  const priorities: [string, number][] = [
    ['Cercanía', 26],
    ['Seguridad', 19],
    ['Encontrar espacio rápido', 9],
    ['Precio', 3],
    ['No entregar la llave', 3],
    ['Poder reservar', 1],
  ]
  return (
    <section id="por-que" className="scroll-mt-20 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow="Por qué ParkLink" title="Parquear en estas zonas es un problema real">
          Lo que nos dijeron conductores que van a estas zonas.
        </SectionHeading>
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <ul className="grid overflow-hidden rounded-panel border border-line sm:grid-cols-2 [&>li]:border-line [&>li:not(:first-child)]:border-t sm:[&>li:nth-child(2)]:border-t-0 sm:[&>li:nth-child(even)]:border-l">
            {stats.map((s) => (
              <li key={s.n + s.d} className="p-5 sm:p-6">
                <p className="font-display text-brand-deep">
                  <span className="text-5xl font-bold">{s.n}</span>
                  <span className="ml-1.5 text-xl font-semibold text-muted">de {s.of}</span>
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink">{s.d}</p>
              </li>
            ))}
          </ul>
          <div className="rounded-panel border border-line p-5 sm:p-6">
            <h3 className="font-display text-xl font-semibold">Qué pesa al elegir dónde parquear</h3>
            <p className="text-xs text-muted">Respuestas de 31 personas, podían elegir varias.</p>
            <ul className="mt-5 space-y-3.5">
              {priorities.map(([label, v], i) => (
                <li key={label}>
                  <div className="flex justify-between text-sm">
                    <span className={i < 2 ? 'font-semibold' : ''}>{label}</span>
                    <span className="font-display text-base font-semibold">{v} de 31</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-[2px] bg-surface" aria-hidden="true">
                    <div className={`h-1.5 rounded-[2px] ${i < 2 ? 'bg-brand-dark' : 'bg-ink/30'}`} style={{ width: `${(v / 31) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-6 text-xs text-muted">
          Fuente: Encuesta del equipo, 31 respuestas válidas, oct y nov de 2026. Muestra de conveniencia, 18 de 31 menores de 25 años.
        </p>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Logo tone="dark" tagline />
        <div className="text-sm text-white/65 sm:text-right">
          <p>Proyecto académico, BARNA Management School. Plan de Negocios para Emprendedores.</p>
          <p>Edgar De León, Gianmarco Pérez y Oscar Franco Figueroa.</p>
          <p className="mt-1 text-white/50">Mockup sin servicio real. Datos, precios y ubicaciones de ejemplo.</p>
        </div>
      </div>
    </footer>
  )
}
