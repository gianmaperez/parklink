import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { AVAILABILITY_LABEL, type Availability, type Tower, availability } from '../data/towers'

/**
 * Marca obligatoria para datos ilustrativos. Discreta (sin borde ni mayúsculas) para no competir
 * con el dato que rotula. La app además muestra una franja fija "Simulación. Datos de ejemplo".
 */
export function ExampleTag({ children = 'Ejemplo', tone = 'light' }: { children?: ReactNode; tone?: 'light' | 'dark' }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-medium ${tone === 'dark' ? 'text-white/65' : 'text-muted'}`}>
      <span className={`h-1 w-1 rounded-full ${tone === 'dark' ? 'bg-white/50' : 'bg-muted/70'}`} aria-hidden="true" />
      {children}
    </span>
  )
}

/** Nota naranja para supuestos aún no validados. */
export function AssumptionNote({ children, tone = 'light' }: { children: ReactNode; tone?: 'light' | 'dark' }) {
  const cls =
    tone === 'dark'
      ? 'border-warn/50 bg-warn/10 text-[#F2B27A]'
      : 'border-warn/35 bg-warn-bg text-warn-ink'
  return (
    <p className={`flex gap-2 rounded-r-control border-l-[3px] px-3 py-2 text-xs leading-snug ${cls}`}>
      <span className="font-semibold">Supuesto.</span>
      <span>{children}</span>
    </p>
  )
}

export const STATUS_TEXT: Record<Availability, string> = {
  available: 'text-ok',
  few: 'text-warn-ink',
  full: 'text-full',
}
export const STATUS_BG: Record<Availability, string> = {
  available: 'bg-ok',
  few: 'bg-warn',
  full: 'bg-full',
}
const BADGE: Record<Availability, string> = {
  available: 'bg-ok-bg text-ok',
  few: 'bg-warn-bg text-warn-ink',
  full: 'bg-full-bg text-full',
}

/** Placa compacta de estado, estilo letrero. */
export function AvailabilityBadge({ tower, size = 'md' }: { tower: Tower; size?: 'sm' | 'md' }) {
  const a = availability(tower)
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-plate font-semibold ${BADGE[a]} ${size === 'sm' ? 'px-1.5 py-0.5 text-[11px]' : 'px-2 py-1 text-xs'}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_BG[a]}`} aria-hidden="true" />
      {a === 'full' ? 'Llena' : (
        <>
          <span className="font-display text-[1.15em] leading-none font-bold">{tower.free}</span> libres
        </>
      )}
      <span className="sr-only">, {AVAILABILITY_LABEL[a]}</span>
    </span>
  )
}

/**
 * Letrero de espacios: el número es el protagonista, como en la entrada de un edificio de parqueo.
 * Barra vertical a la izquierda con el color del estado.
 */
export function SpacesSign({ tower, size = 'md', tone = 'light' }: { tower: Tower; size?: 'md' | 'lg'; tone?: 'light' | 'dark' }) {
  const a = availability(tower)
  const lg = size === 'lg'
  const numCls = tone === 'dark' && a === 'available' ? 'text-[#7FD68A]' : tone === 'dark' && a === 'few' ? 'text-[#F2B27A]' : STATUS_TEXT[a]
  return (
    <span className="inline-flex items-stretch gap-2">
      <span className={`w-[3px] shrink-0 rounded-full ${STATUS_BG[a]}`} aria-hidden="true" />
      <span className="flex flex-col justify-center leading-none">
        {a === 'full' ? (
          <span className={`font-display font-bold uppercase tracking-wide ${lg ? 'text-3xl' : 'text-lg'} ${numCls}`}>Llena</span>
        ) : (
          <span className={`flex items-baseline gap-1 ${numCls}`}>
            <span className={`font-display font-bold ${lg ? 'text-5xl' : 'text-2xl'}`}>{tower.free}</span>
            <span className={`font-semibold ${lg ? 'text-base' : 'text-xs'}`}>libres</span>
          </span>
        )}
        <span className={`mt-1 ${lg ? 'text-sm' : 'text-[11px]'} ${tone === 'dark' ? 'text-white/60' : 'text-muted'}`}>
          de <span className="font-display font-semibold">{tower.capacity}</span> espacios
        </span>
      </span>
      <span className="sr-only">, {AVAILABILITY_LABEL[a]}</span>
    </span>
  )
}

/** Medidor de ocupación en 10 segmentos. Oscuro = ocupado; color del estado = libre. */
export function OccupancyMeter({ tower }: { tower: Tower }) {
  const a = availability(tower)
  const freeSeg = tower.free === 0 ? 0 : Math.max(1, Math.round((tower.free / tower.capacity) * 10))
  const occupied = Math.round(((tower.capacity - tower.free) / tower.capacity) * 100)
  return (
    <div>
      <div className="grid grid-cols-10 gap-1" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={`h-2 rounded-[2px] ${i >= 10 - freeSeg ? STATUS_BG[a] : 'bg-ink/75'}`} />
        ))}
      </div>
      <p className="mt-1.5 flex justify-between text-[11px] text-muted">
        <span>
          Ocupación <span className="font-display font-semibold text-ink">{occupied} %</span>
        </span>
        {tower.free > 0 && <span className={`font-medium ${STATUS_TEXT[a]}`}>Libres</span>}
      </p>
    </div>
  )
}

/** Barra simple (se usa en la landing). */
export function AvailabilityBar({ tower }: { tower: Tower }) {
  const a = availability(tower)
  const pct = Math.max(2, Math.round((tower.free / tower.capacity) * 100))
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-full-bg" aria-hidden="true">
      <div className={`h-full ${STATUS_BG[a]}`} style={{ width: a === 'full' ? '0%' : `${pct}%` }} />
    </div>
  )
}

export function StatusLegend({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const items: [Availability, string][] = [
    ['available', 'Con espacio'],
    ['few', 'Quedan pocos (5 o menos)'],
    ['full', 'Llena'],
  ]
  return (
    <ul className={`flex flex-wrap gap-x-4 gap-y-1 text-xs ${tone === 'dark' ? 'text-white/75' : 'text-muted'}`}>
      {items.map(([a, label]) => (
        <li key={a} className="inline-flex items-center gap-1.5">
          <span className={`h-2.5 w-[3px] rounded-full ${STATUS_BG[a]}`} aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  )
}

type BtnVariant = 'primary' | 'brand' | 'outline' | 'ghost' | 'outline-dark'

const BTN: Record<BtnVariant, string> = {
  primary: 'bg-brand-deep text-white hover:bg-brand-deeper disabled:bg-full-bg disabled:text-muted',
  brand: 'bg-brand text-ink hover:bg-[#3dd9e5] disabled:bg-white/10 disabled:text-white/60',
  outline: 'border border-ink/20 bg-white text-ink hover:border-ink/40 hover:bg-surface disabled:border-line disabled:text-muted disabled:bg-transparent',
  'outline-dark': 'border border-white/30 text-white hover:border-white/60 hover:bg-white/5',
  ghost: 'text-brand-deep hover:bg-soft',
}

export function Button({
  variant = 'primary',
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-5 text-[15px] font-semibold transition-colors duration-150 disabled:cursor-not-allowed ${BTN[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export function SectionHeading({ eyebrow, title, children, tone = 'light' }: { eyebrow: string; title: string; children?: ReactNode; tone?: 'light' | 'dark' }) {
  const dark = tone === 'dark'
  return (
    <div className="max-w-2xl">
      <p className={`text-sm font-semibold ${dark ? 'text-brand' : 'text-brand-deep'}`}>{eyebrow}</p>
      <h2 className={`mt-2 font-display text-4xl font-bold leading-[1.05] sm:text-5xl ${dark ? 'text-white' : 'text-ink'}`}>{title}</h2>
      {children && <div className={`mt-3 text-base leading-relaxed ${dark ? 'text-white/70' : 'text-muted'}`}>{children}</div>}
    </div>
  )
}
