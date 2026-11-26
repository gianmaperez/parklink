import { useEffect as useEffectS, useState as useStateS } from 'react'
import { IconArrowUp, IconFlag, IconSlightLeft, IconSlightRight, IconTurnLeft, IconTurnRight, IconUturn } from '../../components/Icons'
import type { StepType } from '../../lib/route'
import type { ReactNode } from 'react'
import { IconBack, IconCamera, IconKey, IconLock } from '../../components/Icons'

export function ScreenHeader({ title, onBack, right }: { title: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <div className="sticky top-0 z-10 flex h-12 items-center gap-1 border-b border-line bg-surface/95 px-2 backdrop-blur">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-control text-ink hover:bg-white"
          aria-label="Volver"
        >
          <IconBack className="h-5 w-5" />
        </button>
      ) : (
        <span className="w-3" />
      )}
      <h2 className="flex-1 truncate font-display text-lg font-semibold">{title}</h2>
      {right}
    </div>
  )
}

/** Contenedor de sección: plano, con borde fino. Sin sombra. */
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-panel border border-line bg-white p-4 ${className}`}>{children}</div>
}

/** Etiqueta de sección en minúsculas normales. */
export function Label({ children, as: As = 'p' }: { children: ReactNode; as?: 'p' | 'h3' }) {
  return <As className="text-[13px] font-semibold text-muted">{children}</As>
}

/** Franja de confianza: la seguridad como componente visible, no como una línea de texto. */
export function TrustStrip({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const dark = tone === 'dark'
  return (
    <ul
      className={`grid grid-cols-3 divide-x rounded-panel border ${dark ? 'divide-white/10 border-white/10 bg-ink-2' : 'divide-line border-line bg-white'}`}
      aria-label="Seguridad de la torre"
    >
      <TrustItem dark={dark} label="Acceso controlado" icon="lock" />
      <TrustItem dark={dark} label="Cámaras" icon="camera" />
      <TrustItem dark={dark} label="Tu llave contigo" icon="key" />
    </ul>
  )
}

function TrustItem({ label, icon, dark }: { label: string; icon: 'lock' | 'camera' | 'key'; dark: boolean }) {
  const I = icon === 'lock' ? IconLock : icon === 'camera' ? IconCamera : IconKey
  return (
    <li className="flex flex-col items-center gap-1.5 px-1 py-3 text-center">
      <I className={`h-5 w-5 ${dark ? 'text-brand' : 'text-brand-dark'}`} />
      <span className={`text-[11px] font-semibold leading-tight ${dark ? 'text-white/85' : 'text-ink'}`}>{label}</span>
    </li>
  )
}


/** Re-render cada segundo (para "hace 3 s"). */
export function useNow(ms = 1000) {
  const [now, setNow] = useStateS(() => Date.now())
  useEffectS(() => {
    const id = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(id)
  }, [ms])
  return now
}

/** Indicador de disponibilidad en vivo (simulada). */
export function LiveBadge({ updatedAt, tone = 'light' }: { updatedAt: number; tone?: 'light' | 'dark' }) {
  const now = useNow()
  const s = Math.max(0, Math.round((now - updatedAt) / 1000))
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-plate px-2 py-1 text-[11px] font-semibold ${tone === 'dark' ? 'bg-white/10 text-white/85' : 'border border-line bg-white text-ink'}`}
      aria-live="off"
    >
      <span className="live-dot h-1.5 w-1.5 rounded-full bg-ok" aria-hidden="true" />
      En vivo
      <span className={`font-medium ${tone === 'dark' ? 'text-white/55' : 'text-muted'}`}>simulado, hace {s} s</span>
    </span>
  )
}

export function StepIcon({ type, className = 'h-5 w-5' }: { type: StepType; className?: string }) {
  const I =
    type === 'left' ? IconTurnLeft
    : type === 'right' ? IconTurnRight
    : type === 'slight-left' ? IconSlightLeft
    : type === 'slight-right' ? IconSlightRight
    : type === 'uturn' ? IconUturn
    : type === 'arrive' ? IconFlag
    : IconArrowUp
  return <I className={className} />
}

/** Encuadre aproximado para que una lista de puntos quepa en la vista del mapa. */
export function fitView(points: [number, number][], aspect = 1.5, pad = 1.35): { x: number; y: number; w: number } {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const [x, y] of points) {
    if (x < x0) x0 = x
    if (y < y0) y0 = y
    if (x > x1) x1 = x
    if (y > y1) y1 = y
  }
  const w = Math.max((x1 - x0) * pad, ((y1 - y0) * pad) / aspect, 60)
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w }
}
