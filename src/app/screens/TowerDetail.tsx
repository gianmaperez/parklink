import { IconCamera, IconCar, IconChevron, IconClock, IconKey, IconNavigate, IconQr, IconWalk } from '../../components/Icons'
import { Button, ExampleTag, OccupancyMeter, SpacesSign } from '../../components/ui'
import { DESTINATIONS, EXAMPLE_RATE_PER_HOUR, availability, formatRD, nearestWithSpace } from '../../data/towers'
import { formatMeters, formatMinutes } from '../../lib/route'
import { useStore } from '../store'
import type { Nav } from '../types'
import { Card, Label, LiveBadge, ScreenHeader, TrustStrip } from './shared'

export function TowerDetail({ towerId, nav }: { towerId: string; nav: Nav }) {
  const s = useStore()
  const t = s.tower(towerId)
  const a = availability(t)
  const full = a === 'full'
  const tr = s.travel[t.id]
  const booked = s.activeBooking?.towerId === t.id
  const alt = full ? nearestWithSpace(t, s.towers) : undefined

  return (
    <div>
      <ScreenHeader title={t.name} onBack={nav.back} />
      <div className="space-y-3 px-4 pb-6 pt-3">
        <Card>
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] font-semibold text-muted">Torre en {t.zone}</p>
            <LiveBadge updatedAt={s.updatedAt} />
          </div>
          <div className="mt-3">
            <SpacesSign tower={t} size="lg" />
          </div>
          <div className="mt-4">
            <OccupancyMeter tower={t} />
          </div>
          <p className="mt-2 text-[11px] text-muted">Ubicación ilustrativa. Espacios de ejemplo que cambian en vivo.</p>
        </Card>

        {booked && (
          <p className="rounded-r-control border-l-[3px] border-ok bg-ok-bg px-3 py-2 text-xs font-medium text-ok">
            Tienes reserva aquí hoy a las {s.activeBooking!.arrival}, con tu espacio apartado
          </p>
        )}

        {/* Distancias: lo que más pesa al elegir */}
        <div className="overflow-hidden rounded-panel border border-line bg-white">
          <dl className="grid grid-cols-2 divide-x divide-line">
            <div className="px-4 py-3">
              <dt className="flex items-center gap-1 text-[11px] text-muted">
                <IconCar className="h-3.5 w-3.5" /> En carro desde ti
              </dt>
              <dd className="font-display text-2xl font-bold leading-tight">{formatMinutes(tr.drive.seconds)} min</dd>
              <dd className="text-xs text-muted">{formatMeters(tr.drive.meters)}</dd>
            </div>
            <div className="px-4 py-3">
              <dt className="flex items-center gap-1 text-[11px] text-muted">
                <IconWalk className="h-3.5 w-3.5" /> A pie a tu destino
              </dt>
              <dd className="font-display text-2xl font-bold leading-tight">{formatMinutes(tr.walk.seconds)} min</dd>
              <dd className="truncate text-xs text-muted">{DESTINATIONS[s.destination].label}</dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={() => nav.go({ name: 'route', towerId: t.id })}
            className="flex w-full items-center justify-center gap-2 border-t border-line py-3 text-sm font-semibold text-brand-deep hover:bg-surface"
          >
            <IconNavigate className="h-4 w-4" /> Cómo llegar
          </button>
        </div>

        <TrustStrip />

        <Card className="!p-0">
          <dl className="divide-y divide-line">
            <Row icon={<IconClock className="h-5 w-5" />} label="Horario" value={t.hours} note="Ejemplo" />
            <Row
              icon={<span className="font-display text-sm font-bold">RD$</span>}
              label="Tarifa"
              value={
                <span className="whitespace-nowrap">
                  <span className="font-display text-lg font-semibold">{formatRD(EXAMPLE_RATE_PER_HOUR)}</span> por hora
                </span>
              }
              note="Precio de ejemplo"
            />
          </dl>
        </Card>

        <Card>
          <Label as="h3">Cómo entrar</Label>
          <ol className="mt-3 space-y-3 text-sm">
            <Step n={1} icon={<IconQr className="h-4 w-4" />}>
              Llega a la entrada y escanea tu QR. Si no reservaste, usa el kiosco.
            </Step>
            <Step n={2} icon={<IconKey className="h-4 w-4" />}>
              Deja el carro en la plataforma, apágalo y bájate con tu llave.
            </Step>
            <Step n={3} icon={<IconCamera className="h-4 w-4" />}>
              La torre guarda tu carro. Acceso controlado y cámaras.
            </Step>
          </ol>
        </Card>

        {a === 'few' && !booked && (
          <p className="rounded-r-control border-l-[3px] border-warn bg-warn-bg px-3 py-2.5 text-xs font-medium text-warn-ink">
            Quedan pocos espacios. Si quieres asegurar el tuyo, reserva.
          </p>
        )}

        {full && !booked && (
          <div className="overflow-hidden rounded-panel border border-line bg-white" role="status">
            <div className="border-l-[3px] border-full bg-full-bg px-4 py-3 text-xs">
              <p className="font-semibold text-ink">Esta torre está llena ahora.</p>
              <p className="mt-0.5 text-muted">No puedes reservar ni entrar sin reserva hasta que se libere un espacio.</p>
            </div>
            {alt && (
              <button
                type="button"
                onClick={() => nav.replace({ name: 'detail', towerId: alt.id })}
                className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-surface"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] text-muted">Torre con espacio más cercana</span>
                  <span className="block font-semibold text-brand-deep">Ver {alt.name}</span>
                </span>
                <SpacesSign tower={alt} />
                <IconChevron className="h-4 w-4 shrink-0 text-muted" />
              </button>
            )}
          </div>
        )}

        {!booked && (
          <div className="grid gap-2 pt-1">
            {!full && <p className="px-1 text-xs text-muted">Reservar es opcional. Si hay espacio, puedes llegar y entrar.</p>}
            <Button onClick={() => nav.go({ name: 'reserve', towerId: t.id })} disabled={full}>
              Reservar
            </Button>
            <Button
              variant="outline"
              onClick={() => nav.go({ name: 'direct', towerId: t.id })}
              disabled={full}
              aria-describedby={full ? 'full-msg' : undefined}
            >
              Entrar sin reserva
            </Button>
            {full && (
              <span id="full-msg" className="sr-only">
                Entrar sin reserva no está disponible porque la torre está llena.
              </span>
            )}
          </div>
        )}
        {booked && (
          <Button className="w-full" onClick={() => nav.go({ name: 'confirm', booking: s.activeBooking!, view: true })}>
            Ver mi QR de acceso
          </Button>
        )}
        <p className="px-1 text-[11px] text-muted">
          <ExampleTag>Tiempos estimados de ejemplo, por calles reales y sin tráfico real</ExampleTag>
        </p>
      </div>
    </div>
  )
}

function Row({ icon, label, value, note }: { icon: React.ReactNode; label: string; value: React.ReactNode; note?: string }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center text-brand-dark">{icon}</span>
      <div className="min-w-0 flex-1">
        <dt className="text-[11px] text-muted">{label}</dt>
        <dd className="text-sm font-medium text-ink">{value}</dd>
      </div>
      {note && <ExampleTag>{note}</ExampleTag>}
    </div>
  )
}

function Step({ n, icon, children }: { n: number; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-plate bg-ink font-display text-[13px] font-semibold text-white">{n}</span>
      <span className="flex-1 leading-snug">{children}</span>
      <span className="text-muted">{icon}</span>
    </li>
  )
}
