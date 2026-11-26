import { useState, type FormEvent } from 'react'
import { IconCard, IconStar } from '../../components/Icons'
import { Button, ExampleTag } from '../../components/ui'
import { ARRIVAL_TIMES, EXAMPLE_RATE_PER_HOUR, EXAMPLE_VEHICLES, formatRD } from '../../data/towers'
import { useStore } from '../store'
import type { Booking, Nav } from '../types'
import { Card, Label, ScreenHeader } from './shared'

function formatCard(v: string) {
  return v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
}
function formatExp(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

/** Agrupa "9:30 a. m." en { hora: "9:30", periodo: "a. m." } para mostrar horas cortas bajo su periodo. */
const TIME_GROUPS = ['a. m.', 'p. m.'].map((period) => ({
  period,
  times: ARRIVAL_TIMES.filter((h) => h.endsWith(period)).map((h) => ({ value: h, short: h.replace(` ${period}`, '') })),
}))

export function Reserve({ towerId, nav }: { towerId: string; nav: Nav }) {
  const s = useStore()
  const t = s.tower(towerId)
  const [arrival, setArrival] = useState(ARRIVAL_TIMES[1])
  const [hours, setHours] = useState(2)
  const [vehicle, setVehicle] = useState(EXAMPLE_VEHICLES[0].id)
  const [name, setName] = useState('')
  const [number, setNumber] = useState('')
  const [exp, setExp] = useState('')
  const [cvv, setCvv] = useState('')
  const [tried, setTried] = useState(false)

  // Con membresía activa la hora ya está pagada: no se cobra la reserva ni se pide tarjeta.
  const member = s.membership
  const total = member ? 0 : hours * EXAMPLE_RATE_PER_HOUR
  const errors = member ? { name: '', number: '', exp: '', cvv: '' } : {
    name: name.trim().length < 3 ? 'Escribe el nombre como aparece en la tarjeta.' : '',
    number: number.replace(/\D/g, '').length !== 16 ? 'La tarjeta debe tener 16 dígitos.' : '',
    exp: !/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp) ? 'Usa el formato MM/AA.' : '',
    cvv: !/^\d{3}$/.test(cvv) ? 'Son 3 dígitos.' : '',
  }
  const valid = Object.values(errors).every((e) => !e)

  function submit(e: FormEvent) {
    e.preventDefault()
    setTried(true)
    if (!valid) return
    const v = EXAMPLE_VEHICLES.find((x) => x.id === vehicle)!
    const code = `PL-${t.zone.slice(0, 2).toUpperCase()}${Math.floor(1000 + Math.random() * 9000)}`
    const booking: Booking = {
      code,
      towerId: t.id,
      arrival,
      hours,
      vehicle: `${v.label}, ${v.plate}`,
      total,
      last4: member ? '' : number.replace(/\D/g, '').slice(-4),
      status: 'active',
      dateLabel: 'Hoy',
    }
    s.addBooking(booking)
    nav.replace({ name: 'confirm', booking })
  }

  const err = (k: keyof typeof errors) => (tried && errors[k] ? errors[k] : '')

  return (
    <form onSubmit={submit} noValidate className="flex min-h-full flex-col">
      <ScreenHeader title={`Reservar en ${t.name}`} onBack={nav.back} />
      <div className="flex-1 space-y-3 px-4 pb-4 pt-3">
        <Card className="!px-0">
          <div className="px-4">
            <Label as="h3">Hora de llegada, hoy</Label>
          </div>
          <div className="no-scrollbar mt-2 flex gap-4 overflow-x-auto px-4 pb-1" role="radiogroup" aria-label="Hora de llegada, hoy">
            {TIME_GROUPS.map((g) => (
              <div key={g.period} className="shrink-0">
                <p className="mb-1.5 text-[11px] font-medium text-muted">{g.period}</p>
                <div className="flex gap-1.5">
                  {g.times.map((h) => (
                    <button
                      key={h.value}
                      type="button"
                      role="radio"
                      aria-checked={arrival === h.value}
                      aria-label={h.value}
                      onClick={() => setArrival(h.value)}
                      className={`h-10 min-w-14 rounded-plate border px-2.5 font-display text-base font-semibold transition-colors ${
                        arrival === h.value ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink/30'
                      }`}
                    >
                      {h.short}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-line px-4 pt-3">
            <div>
              <Label>Tiempo estimado</Label>
              <p className="font-display text-xl font-semibold">
                {hours} {hours === 1 ? 'hora' : 'horas'}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <StepBtn label="Quitar una hora" onClick={() => setHours((h) => Math.max(1, h - 1))} disabled={hours <= 1}>
                −
              </StepBtn>
              <StepBtn label="Agregar una hora" onClick={() => setHours((h) => Math.min(8, h + 1))} disabled={hours >= 8}>
                +
              </StepBtn>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <Label as="h3">Vehículo</Label>
            <ExampleTag />
          </div>
          <div className="mt-2 space-y-1.5">
            {EXAMPLE_VEHICLES.map((v) => (
              <label
                key={v.id}
                className={`flex cursor-pointer items-center justify-between rounded-control border px-3 py-2.5 text-sm transition-colors ${
                  vehicle === v.id ? 'border-brand-dark bg-soft' : 'border-line hover:border-ink/30'
                }`}
              >
                <span>
                  <span className="font-semibold">{v.label}</span>
                  <span className="mt-0.5 block text-[11px] text-muted">
                    Placa <span className="font-display text-[13px] font-semibold tracking-wide text-ink">{v.plate}</span>
                  </span>
                </span>
                <input
                  type="radio"
                  name="vehicle"
                  value={v.id}
                  checked={vehicle === v.id}
                  onChange={() => setVehicle(v.id)}
                  className="h-4 w-4 accent-[#008BA3]"
                />
              </label>
            ))}
          </div>
        </Card>

        {member ? (
          <Card>
            <div className="flex items-center justify-between">
              <Label as="h3">Pago</Label>
              <IconStar className="h-5 w-5 text-brand-dark" />
            </div>
            <p className="mt-2 text-sm">
              Incluido en tu membresía{member.kind === 'bank' ? ` con ${member.bank}` : ' ParkLink'}. Esta reserva no se cobra aparte.
            </p>
            <p className="mt-3 rounded-r-control border-l-[3px] border-brand-dark bg-soft px-3 py-2 text-[11px] text-brand-deep">
              Membresía simulada. Es un mockup: no se cobra nada.
            </p>
          </Card>
        ) : (
        <Card>
          <div className="flex items-center justify-between">
            <Label as="h3">Pago con tarjeta</Label>
            <IconCard className="h-5 w-5 text-muted" />
          </div>
          <div className="mt-3 space-y-3">
            <Field id="cc-name" label="Nombre en la tarjeta" error={err('name')}>
              <input id="cc-name" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} placeholder="Como aparece en la tarjeta" className={inputCls(!!err('name'))} aria-invalid={!!err('name')} />
            </Field>
            <Field id="cc-number" label="Número de tarjeta" error={err('number')}>
              <input id="cc-number" inputMode="numeric" autoComplete="off" value={number} onChange={(e) => setNumber(formatCard(e.target.value))} placeholder="0000 0000 0000 0000" className={`${inputCls(!!err('number'))} tabular-nums`} aria-invalid={!!err('number')} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field id="cc-exp" label="Vence" error={err('exp')}>
                <input id="cc-exp" inputMode="numeric" autoComplete="off" value={exp} onChange={(e) => setExp(formatExp(e.target.value))} placeholder="MM/AA" className={`${inputCls(!!err('exp'))} tabular-nums`} aria-invalid={!!err('exp')} />
              </Field>
              <Field id="cc-cvv" label="CVV" error={err('cvv')}>
                <input id="cc-cvv" inputMode="numeric" autoComplete="off" value={cvv} onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))} placeholder="000" className={`${inputCls(!!err('cvv'))} tabular-nums`} aria-invalid={!!err('cvv')} />
              </Field>
            </div>
          </div>
          <p className="mt-3 rounded-r-control border-l-[3px] border-brand-dark bg-soft px-3 py-2 text-[11px] text-brand-deep">
            Pago simulado. Es un mockup: no escribas datos reales, no se cobra nada.
          </p>
        </Card>
        )}
      </div>

      {/* Resumen fijo: siempre ves cuánto vas a pagar mientras llenas el formulario. */}
      <div className="sticky bottom-0 z-10 border-t border-line bg-white px-4 pb-4 pt-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] text-muted">
              {member
                ? `${hours} ${hours === 1 ? 'hora' : 'horas'}, incluidas en tu membresía`
                : `${formatRD(EXAMPLE_RATE_PER_HOUR)} x ${hours} ${hours === 1 ? 'hora' : 'horas'}`}
            </p>
            <p className={`font-display text-2xl font-bold leading-none ${member ? 'text-ok' : ''}`}>
              {member ? 'Sin cargo' : formatRD(total)}
            </p>
          </div>
          <ExampleTag>Precio de ejemplo</ExampleTag>
        </div>
        {tried && !valid && (
          <p className="mt-2 text-xs font-medium text-warn-ink" role="alert">
            Revisa los datos de la tarjeta.
          </p>
        )}
        <Button type="submit" className="mt-3 w-full">
          {member ? 'Reservar con mi membresía' : `Pagar ${formatRD(total)} y reservar`}
        </Button>
      </div>
    </form>
  )
}

function inputCls(error: boolean) {
  // 16 px: por debajo de eso iOS Safari acerca la pantalla al enfocar el campo.
  return `h-12 w-full rounded-control border bg-white px-3 text-[16px] outline-none transition-colors placeholder:text-[#8A949C] focus:border-brand-dark focus:ring-1 focus:ring-brand-dark ${
    error ? 'border-warn' : 'border-line'
  }`
}

function Field({ id, label, error, children }: { id: string; label: string; error: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-ink">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-[11px] text-warn-ink">{error}</p>}
    </div>
  )
}

function StepBtn({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex h-10 w-10 items-center justify-center rounded-control border border-line bg-white text-lg font-semibold hover:border-ink/30 disabled:opacity-40"
    >
      {children}
    </button>
  )
}
