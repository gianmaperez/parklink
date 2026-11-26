import { IconCheck, IconKey, IconNavigate, IconShield } from '../../components/Icons'
import { QrCode } from '../../components/QrCode'
import { Button, ExampleTag } from '../../components/ui'
import { formatRD } from '../../data/towers'
import { formatMinutes } from '../../lib/route'
import { useStore } from '../store'
import type { Booking, Nav } from '../types'
import { Card, Label } from './shared'

export function Confirm({ booking, nav, view = false }: { booking: Booking; nav: Nav; view?: boolean }) {
  const s = useStore()
  const t = s.tower(booking.towerId)
  const tr = s.travel[t.id]
  return (
    <div className="space-y-3 px-4 pb-6 pt-5">
      <div className="confirm-in flex flex-col items-center text-center" role="status">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ok-bg text-ok">
          <IconCheck className="h-6 w-6" />
        </span>
        <h2 className="mt-3 font-display text-3xl font-bold leading-none">{view ? 'Tu reserva' : 'Reserva confirmada'}</h2>
        <p className="mt-2 text-sm text-muted">
          {t.name}, hoy a las {booking.arrival}
        </p>
      </div>

      <Card className="confirm-in flex flex-col items-center [animation-delay:120ms]">
        <Label>Tu acceso</Label>
        <div className="mt-3 rounded-panel border border-line p-3">
          <QrCode value={booking.code} />
        </div>
        <p className="mt-3 font-display text-2xl font-bold tracking-[0.12em]">{booking.code}</p>
        <p className="mt-1 text-center text-[11px] text-muted">Escanéalo en la entrada de la torre. QR simulado.</p>
        <p className="mt-3 w-full border-t border-line pt-3 text-center text-xs text-muted">
          <span className="font-display text-base font-semibold text-ink">{formatMinutes(tr.drive.seconds)} min</span> en carro desde ti (ejemplo)
        </p>
      </Card>

      <div className="confirm-in overflow-hidden rounded-panel bg-ink text-white [animation-delay:200ms]">
        <div className="flex items-center gap-3 p-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-brand text-ink">
            <IconKey className="h-6 w-6" />
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-tight">Tu llave se queda contigo</p>
            <p className="text-xs text-white/70">Dejas el carro en la plataforma y la torre lo guarda. Nadie más lo maneja.</p>
          </div>
        </div>
        <p className="flex items-center gap-2 border-t border-white/10 px-4 py-2.5 text-[11px] text-white/75">
          <IconShield className="h-4 w-4 text-brand" />
          Acceso controlado y cámaras en la torre
        </p>
      </div>

      <Card className="!p-0">
        <div className="flex items-center justify-between px-4 pt-3">
          <Label as="h3">Detalles</Label>
          <ExampleTag />
        </div>
        <dl className="mt-1 divide-y divide-line text-sm">
          <Item k="Torre" v={`${t.name}, ${t.zone}`} />
          <Item k="Llegada" v={`Hoy, ${booking.arrival}`} />
          <Item k="Tiempo" v={`${booking.hours} ${booking.hours === 1 ? 'hora' : 'horas'}`} />
          <Item k="Vehículo" v={booking.vehicle} />
          <Item
            k="Pagado"
            v={booking.last4 ? `${formatRD(booking.total)}, tarjeta terminada en ${booking.last4}` : 'Sin cargo, incluido en tu membresía'}
          />
        </dl>
        <p className="border-t border-line px-4 py-2.5 text-[11px] text-muted">Precio de ejemplo. Pago simulado.</p>
      </Card>

      <div className="grid gap-2">
        <Button className="w-full" onClick={() => nav.go({ name: 'route', towerId: t.id })}>
          <IconNavigate className="h-4 w-4" /> Cómo llegar a {t.name}
        </Button>
        <Button variant="outline" className="w-full" onClick={nav.home}>
          Volver al mapa
        </Button>
      </div>
    </div>
  )
}

function Item({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3 px-4 py-2.5">
      <dt className="text-muted">{k}</dt>
      <dd className="text-right font-medium">{v}</dd>
    </div>
  )
}
