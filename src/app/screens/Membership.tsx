import { useState } from 'react'
import { IconBank, IconCheck, IconStar } from '../../components/Icons'
import { AssumptionNote, Button, ExampleTag } from '../../components/ui'
import { EXAMPLE_BANK_PREMIUM_MONTHLY, EXAMPLE_MEMBERSHIP_MONTHLY, formatRD } from '../../data/towers'
import { useStore } from '../store'
import type { Nav } from '../types'
import { Card, Label, ScreenHeader } from './shared'
import { Suscripcion } from './Suscripcion'

const EXAMPLE_BANKS = ['Banco de ejemplo A', 'Banco de ejemplo B', 'Banco de ejemplo C']

export function MembershipScreen({ nav }: { nav: Nav }) {
  const state = useStore()
  const [choice, setChoice] = useState<'bank' | 'subscription'>(state.membership?.kind ?? 'bank')
  const [bank, setBank] = useState(state.membership?.kind === 'bank' ? state.membership.bank : EXAMPLE_BANKS[0])
  const [alta, setAlta] = useState(false)
  const m = state.membership

  if (alta) return <Suscripcion onListo={() => setAlta(false)} onCancelar={() => setAlta(false)} />

  return (
    <div>
      <ScreenHeader title="Membresía" />
      <div className="space-y-3 px-4 pb-6 pt-3">
        <p className="px-1 text-sm text-muted">Entra a cualquiera de las 10 torres sin pagar cada vez. Elige cómo:</p>

        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Tipo de membresía">
          <Option
            active={choice === 'bank'}
            onClick={() => setChoice('bank')}
            icon={<IconBank className="h-5 w-5" />}
            title="Con tu banco"
            text="Si tu tarjeta tiene el beneficio, la vinculas y listo."
          />
          <Option
            active={choice === 'subscription'}
            onClick={() => setChoice('subscription')}
            icon={<IconStar className="h-5 w-5" />}
            title="Suscripción ParkLink"
            text="Membresía propia de ParkLink, con pago recurrente."
          />
        </div>

        {choice === 'bank' ? (
          <Card className="!p-0">
            <div className="flex items-center justify-between px-4 pt-3">
              <Label as="h3">Elige tu banco</Label>
              <ExampleTag />
            </div>
            <div className="mt-2 divide-y divide-line border-y border-line">
              {EXAMPLE_BANKS.map((b) => (
                <label key={b} className={`flex cursor-pointer items-center justify-between px-4 py-3 text-sm transition-colors ${bank === b ? 'bg-soft' : 'hover:bg-surface'}`}>
                  <span className={bank === b ? 'font-semibold' : 'font-medium'}>{b}</span>
                  <input type="radio" name="bank" checked={bank === b} onChange={() => setBank(b)} className="h-4 w-4 accent-[#008BA3]" />
                </label>
              ))}
            </div>
            <dl className="divide-y divide-line border-b border-line text-sm">
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <dt className="text-muted">Tarjeta premium con el beneficio</dt>
                <dd className="text-right">
                  <span className="font-display text-lg font-semibold text-ok">No pagas</span>
                  <span className="mt-0.5 block text-[11px] text-muted">Tu banco cubre {formatRD(EXAMPLE_BANK_PREMIUM_MONTHLY)} al mes</span>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <dt className="text-muted">Otras tarjetas del banco</dt>
                <dd className="text-right">
                  <span className="font-display text-lg font-semibold">{formatRD(EXAMPLE_MEMBERSHIP_MONTHLY)}</span>
                  <span className="mt-0.5 block text-[11px] text-muted">al mes, lo pagas tú</span>
                </dd>
              </div>
            </dl>
            <div className="space-y-3 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-muted">Aplica solo en ciertas tarjetas del banco. Condiciones por definir.</p>
                <ExampleTag>Precios de ejemplo</ExampleTag>
              </div>
              <AssumptionNote>Todavía no hay alianzas con bancos. Los nombres y los precios son de ejemplo.</AssumptionNote>
            </div>
          </Card>
        ) : (
          <Card className="!p-0">
            <div className="px-4 pt-3">
              <Label as="h3">Qué incluye</Label>
            </div>
            <ul className="mt-2 divide-y divide-line border-y border-line text-sm">
              {['Entrada en las 10 torres', 'Pago recurrente con tarjeta en la app', 'Ves los espacios libres antes de llegar'].map((x) => (
                <li key={x} className="flex gap-2 px-4 py-3">
                  <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-dark" />
                  {x}
                </li>
              ))}
            </ul>
            <div className="flex items-end justify-between gap-3 px-4 py-3">
              <div>
                <p className="text-xs text-muted">Precio mensual</p>
                <p className="font-display text-2xl font-bold leading-none">{formatRD(EXAMPLE_MEMBERSHIP_MONTHLY)}</p>
              </div>
              <ExampleTag>Precio de ejemplo</ExampleTag>
            </div>
          </Card>
        )}

        {m && (
          <div className="rounded-r-control border-l-[3px] border-ok bg-ok-bg px-3 py-2.5" role="status">
            <p className="flex items-center gap-2 text-sm font-semibold text-ok">
              <IconCheck className="h-4 w-4" />
              Activa: {m.kind === 'bank' ? m.bank : 'Suscripción ParkLink'} (simulado)
            </p>
            {m.kind === 'subscription' && state.cuenta && (
              <p className="mt-1 pl-6 text-xs text-ok">
                Cuenta de {state.cuenta.nombre}
                {state.pago ? `. Cobro mensual a la tarjeta terminada en ${state.pago.last4}` : ''}. Puedes cambiar tus
                datos en la pestaña Perfil.
              </p>
            )}
          </div>
        )}

        {/* Si ya está activa la opción que estás viendo, no hay nada que contratar. */}
        {!(m && m.kind === choice) && (
          <Button
            className="w-full"
            onClick={() => {
              // Con el banco basta vincular: la cuenta y el medio de pago ya existen allá.
              // La suscripción propia necesita cuenta y tarjeta, y eso va en su propio flujo.
              if (choice === 'bank') state.setMembership({ kind: 'bank', bank })
              else setAlta(true)
            }}
          >
            {choice === 'bank' ? 'Vincular mi tarjeta' : 'Me interesa la suscripción'}
          </Button>
        )}
        {m?.kind === 'subscription' && choice === 'subscription' && (
          <Button variant="outline" className="w-full" onClick={() => setAlta(true)}>
            Cambiar mis datos de cobro
          </Button>
        )}
        {m ? (
          <Button variant="ghost" className="w-full" onClick={() => state.setMembership(null)}>
            Quitar membresía
          </Button>
        ) : (
          <Button variant="ghost" className="w-full" onClick={nav.home}>
            Ahora no
          </Button>
        )}
      </div>
    </div>
  )
}

function Option({ active, onClick, icon, title, text }: { active: boolean; onClick: () => void; icon: React.ReactNode; title: string; text: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`flex flex-col items-start gap-2 rounded-panel border bg-white p-3 text-left transition-colors ${
        active ? 'border-brand-dark ring-1 ring-brand-dark' : 'border-line hover:border-ink/30'
      }`}
    >
      <span className={active ? 'text-brand-dark' : 'text-muted'}>{icon}</span>
      <span>
        <span className="block font-display text-lg font-semibold leading-tight">{title}</span>
        <span className="mt-1 block text-xs leading-snug text-muted">{text}</span>
      </span>
    </button>
  )
}
