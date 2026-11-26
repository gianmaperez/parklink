import { IconChevron, IconNavigate } from '../../components/Icons'
import { QrCode } from '../../components/QrCode'
import { Button, ExampleTag } from '../../components/ui'
import { formatRD } from '../../data/towers'
import { formatMinutes } from '../../lib/route'
import { useStore } from '../store'
import type { Nav } from '../types'
import { Card, ScreenHeader } from './shared'

export function Bookings({ nav }: { nav: Nav }) {
  const s = useStore()
  const active = s.activeBooking
  const past = s.bookings.filter((b) => b.status === 'done')

  return (
    <div>
      <ScreenHeader title="Mis reservas" />
      <div className="space-y-4 px-4 pb-6 pt-3">
        <section aria-labelledby="active-title">
          <div className="mb-2 flex items-center justify-between px-1">
            <h3 id="active-title" className="text-[13px] font-semibold text-muted">
              Reserva activa
            </h3>
            {active && <ExampleTag />}
          </div>
          {active ? (
            <ActiveCard code={active.code} nav={nav} />
          ) : (
            <Card>
              <p className="font-display text-xl font-semibold">No tienes una reserva activa</p>
              <p className="mt-1 text-sm text-muted">Reservar es opcional. Si una torre tiene espacio, puedes llegar y entrar en el kiosco.</p>
              <Button className="mt-3 w-full" onClick={nav.home}>
                Ver torres en el mapa
              </Button>
            </Card>
          )}
        </section>

        <section aria-labelledby="past-title">
          <div className="mb-2 flex items-center justify-between px-1">
            <h3 id="past-title" className="text-[13px] font-semibold text-muted">
              Anteriores
            </h3>
            <ExampleTag>Historial de ejemplo</ExampleTag>
          </div>
          <ul className="divide-y divide-line overflow-hidden rounded-panel border border-line bg-white">
            {past.map((b) => {
              const t = s.tower(b.towerId)
              return (
                <li key={b.code}>
                  <button type="button" onClick={() => nav.go({ name: 'detail', towerId: t.id })} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-surface">
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{t.name}</span>
                      <span className="block text-xs text-muted">
                        {b.dateLabel}, {b.arrival}, {b.hours} {b.hours === 1 ? 'hora' : 'horas'}
                      </span>
                    </span>
                    <span className={`font-display text-base font-semibold ${b.total === 0 ? 'text-ok' : ''}`}>
                      {b.total === 0 ? 'Membresía' : formatRD(b.total)}
                    </span>
                    <IconChevron className="h-4 w-4 text-muted" />
                  </button>
                </li>
              )
            })}
          </ul>
          <p className="mt-2 px-1 text-[11px] text-muted">Precios de ejemplo. Pagos simulados.</p>
        </section>
      </div>
    </div>
  )
}

function ActiveCard({ code, nav }: { code: string; nav: Nav }) {
  const s = useStore()
  const b = s.bookings.find((x) => x.code === code)!
  const t = s.tower(b.towerId)
  const tr = s.travel[t.id]
  return (
    <div className="overflow-hidden rounded-panel border border-line bg-white">
      <div className="flex items-start gap-3 p-4">
        <div className="min-w-0 flex-1">
          <p className="font-display text-2xl font-bold leading-tight">{t.name}</p>
          <p className="text-sm text-muted">Hoy, {b.arrival}, {b.hours} {b.hours === 1 ? 'hora' : 'horas'}</p>
          <p className="mt-2 text-xs text-muted">
            <span className="font-display text-base font-semibold text-ink">{formatMinutes(tr.drive.seconds)} min</span> en carro desde ti
          </p>
          <p className="mt-1 font-display text-lg font-bold tracking-[0.1em]">{b.code}</p>
        </div>
        <button type="button" onClick={() => nav.go({ name: 'confirm', booking: b, view: true })} className="rounded-control border border-line p-1.5 hover:border-ink/30" aria-label="Ver mi QR de acceso en grande">
          <QrCode value={b.code} size={84} />
        </button>
      </div>
      <p className="border-t border-line bg-ok-bg px-4 py-2 text-xs font-medium text-ok">Tu espacio está apartado aunque la torre se llene.</p>
      <div className="grid grid-cols-2 gap-2 border-t border-line p-3">
        <Button onClick={() => nav.go({ name: 'route', towerId: t.id })}>
          <IconNavigate className="h-4 w-4" /> Cómo llegar
        </Button>
        <Button variant="outline" onClick={() => nav.go({ name: 'confirm', booking: b, view: true })}>
          Ver QR
        </Button>
      </div>
      <button type="button" onClick={() => s.finishBooking(b.code)} className="w-full border-t border-line py-2.5 text-xs font-semibold text-muted hover:bg-surface">
        Ya la usé, moverla al historial
      </button>
    </div>
  )
}

