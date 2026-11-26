import { useState } from 'react'
import { IconBack, IconCard, IconCash, IconCheck, IconKey } from '../../components/Icons'
import { Logo } from '../../components/Logo'
import { AssumptionNote, Button, ExampleTag, SpacesSign } from '../../components/ui'
import { EXAMPLE_RATE_PER_HOUR, availability, formatRD } from '../../data/towers'
import { useStore } from '../store'
import type { Nav } from '../types'
import { TrustStrip } from './shared'

type Method = 'cash' | 'card'

/** Simulación de la pantalla del kiosco en la entrada de la torre. */
export function DirectEntry({ towerId, nav }: { towerId: string; nav: Nav }) {
  const t = useStore().tower(towerId)
  const [method, setMethod] = useState<Method | null>(null)
  const [done, setDone] = useState(false)
  const [ticket] = useState(() => `T-${Math.floor(10000 + Math.random() * 90000)}`)

  // Regla: solo se habilita si hay disponibilidad.
  if (availability(t) === 'full') {
    return (
      <Shell onBack={nav.back}>
        <div className="rounded-panel border border-white/10 bg-ink-2 p-5 text-center">
          <p className="font-display text-2xl font-bold">Torre llena</p>
          <p className="mt-1 text-sm text-white/70">No hay espacios para entrar sin reserva.</p>
        </div>
      </Shell>
    )
  }

  return (
    <Shell onBack={nav.back}>
      {/* Letrero de entrada */}
      <div className="rounded-panel border border-white/10 bg-ink-2 px-4 py-4">
        <p className="text-sm font-medium text-brand">Bienvenido a</p>
        <div className="mt-1 flex items-end justify-between gap-3">
          <p className="font-display text-4xl font-bold leading-none">{t.name}</p>
          <SpacesSign tower={t} tone="dark" />
        </div>
        <p className="mt-3 border-t border-white/10 pt-2 text-[11px] text-white/55">Espacios libres ahora. Ejemplo.</p>
      </div>

      {!done ? (
        <>
          <p className="mt-6 text-sm font-semibold">¿Cómo quieres pagar?</p>
          <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Forma de pago">
            <PayOption active={method === 'cash'} onClick={() => setMethod('cash')} icon={<IconCash className="h-7 w-7" />} label="Efectivo" />
            <PayOption active={method === 'card'} onClick={() => setMethod('card')} icon={<IconCard className="h-7 w-7" />} label="Tarjeta" />
          </div>

          <div className="mt-3 rounded-panel border border-white/10 bg-ink-2 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-white/70">Tarifa</span>
              <span>
                <span className="font-display text-xl font-bold">{formatRD(EXAMPLE_RATE_PER_HOUR)}</span> por hora
              </span>
            </div>
            <div className="mt-1 flex justify-end">
              <ExampleTag tone="dark">Precio de ejemplo</ExampleTag>
            </div>
            <div className="mt-3">
              <AssumptionNote tone="dark">Pagas al salir, en este mismo kiosco, según el tiempo que estuviste.</AssumptionNote>
            </div>
          </div>

          <Button variant="brand" className="mt-5 w-full" disabled={!method} onClick={() => setDone(true)}>
            Entrar a la torre
          </Button>
          {!method && <p className="mt-2 text-center text-xs text-white/70">Elige efectivo o tarjeta para continuar.</p>}
        </>
      ) : (
        <div className="mt-5 space-y-3" role="status">
          <div className="confirm-in rounded-panel bg-white p-5 text-center text-ink">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-ok-bg text-ok">
              <IconCheck className="h-6 w-6" />
            </span>
            <p className="mt-3 font-display text-2xl font-bold">Pasa a la plataforma</p>
            <p className="mt-1 text-sm text-muted">
              Ticket <span className="font-display text-base font-bold tracking-wider text-ink">{ticket}</span>. Pagas con {method === 'cash' ? 'efectivo' : 'tarjeta'} al salir.
            </p>
          </div>
          <div className="confirm-in flex items-center gap-3 rounded-panel bg-brand p-4 text-ink [animation-delay:120ms]">
            <IconKey className="h-7 w-7 shrink-0" />
            <div>
              <p className="font-display text-xl font-bold leading-tight">Tu llave se queda contigo</p>
              <p className="text-xs text-ink/75">Apaga el carro, bájate y llévatela.</p>
            </div>
          </div>
          <TrustStrip tone="dark" />
          <Button variant="outline-dark" className="w-full" onClick={nav.home}>
            Volver a la app
          </Button>
        </div>
      )}
    </Shell>
  )
}

function Shell({ children, onBack }: { children: React.ReactNode; onBack: () => void }) {
  return (
    <div className="min-h-full px-4 pb-6 pt-2 text-white">
      <div className="flex items-center justify-between">
        <button type="button" onClick={onBack} className="flex h-10 w-10 items-center justify-center rounded-control hover:bg-white/10" aria-label="Volver">
          <IconBack className="h-5 w-5" />
        </button>
        <Logo tone="dark" />
        <span className="w-10" />
      </div>
      <p className="mt-2 text-center text-[11px] text-white/60">Pantalla del kiosco en la entrada de la torre. Simulación.</p>
      <div className="mt-4">{children}</div>
    </div>
  )
}

function PayOption({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`flex flex-col items-center gap-2 rounded-control border px-3 py-5 font-semibold transition-colors ${
        active ? 'border-brand bg-brand/10 text-white ring-1 ring-brand' : 'border-white/15 bg-ink-2 text-white/90 hover:border-white/40'
      }`}
    >
      <span className={active ? 'text-brand' : 'text-white/75'}>{icon}</span>
      {label}
    </button>
  )
}
