import { useMemo, useState } from 'react'
import { CityMap } from '../../components/CityMap'
import { IconBack, IconCar, IconNavigate, IconWalk } from '../../components/Icons'
import { Button, ExampleTag, SpacesSign } from '../../components/ui'
import { DESTINATIONS, availability, nearestWithSpace } from '../../data/towers'
import { formatMeters, formatMinutes, route, stepText, type Route } from '../../lib/route'
import { useStore } from '../store'
import type { Nav } from '../types'
import { LiveBadge, StepIcon, fitView } from './shared'

export function RouteScreen({ towerId, nav }: { towerId: string; nav: Nav }) {
  const s = useStore()
  const t = s.tower(towerId)
  const dest = DESTINATIONS[s.destination]
  const [mode, setMode] = useState<'drive' | 'walk'>('drive')

  const drive = useMemo(() => route(s.user.p, [t.x, t.y], 'drive'), [t.id, s.user.p])
  const walk = useMemo(() => route([t.x, t.y], [dest.x, dest.y], 'walk'), [t.id, s.destination])
  const view = useMemo(() => fitView([...(drive?.points ?? [s.user.p]), ...(walk?.points ?? [])], 1.05, 1.3), [drive, walk])

  const full = availability(t) === 'full'
  const booked = s.activeBooking?.towerId === t.id
  const alt = full && !booked ? nearestWithSpace(t, s.towers) : undefined
  const steps: Route | null = mode === 'drive' ? drive : walk

  return (
    <div className="flex h-full flex-col">
      <div className="relative h-[42%] shrink-0">
        <CityMap
          className="absolute inset-0"
          towers={s.towers}
          changed={s.changed}
          selectedId={t.id}
          user={s.user.p}
          destination={{ p: [dest.x, dest.y], label: dest.label }}
          routes={[
            ...(walk ? [{ points: walk.points, kind: 'walk' as const }] : []),
            ...(drive ? [{ points: drive.points, kind: 'drive' as const }] : []),
          ]}
          initial={view}
          focus={{ ...view, key: `${t.id}-${s.user.p.join()}` }}
        />
        <button
          type="button"
          onClick={nav.back}
          className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-control border border-line bg-white shadow-sm hover:bg-surface"
          aria-label="Volver"
        >
          <IconBack className="h-5 w-5" />
        </button>
        <span className="absolute right-3 top-3">
          <LiveBadge updatedAt={s.updatedAt} />
        </span>
      </div>

      <div className="phone-scroll flex-1 overflow-y-auto border-t border-line bg-surface">
        <div className="space-y-3 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-muted">Cómo llegar a</p>
              <h2 className="font-display text-2xl font-bold leading-tight">{t.name}</h2>
              <p className="text-xs text-muted">Torre en {t.zone}, ubicación ilustrativa</p>
            </div>
            <SpacesSign tower={t} />
          </div>

          {/* Resumen: en carro hasta la torre, a pie hasta el destino */}
          <div className="grid grid-cols-2 overflow-hidden rounded-panel border border-line bg-white" role="tablist" aria-label="Tramo de la ruta">
            <LegTab
              active={mode === 'drive'}
              onClick={() => setMode('drive')}
              icon={<IconCar className="h-4 w-4" />}
              label="En carro hasta la torre"
              value={drive ? `${formatMinutes(drive.seconds)} min` : 'Sin ruta'}
              sub={drive ? formatMeters(drive.meters) : ''}
            />
            <LegTab
              active={mode === 'walk'}
              onClick={() => setMode('walk')}
              icon={<IconWalk className="h-4 w-4" />}
              label="A pie hasta tu destino"
              value={walk ? `${formatMinutes(walk.seconds)} min` : 'Sin ruta'}
              sub={walk ? formatMeters(walk.meters) : ''}
              border
            />
          </div>
          <div className="flex justify-between gap-2 px-1">
            <ExampleTag>Tiempos estimados de ejemplo, sin tráfico real</ExampleTag>
          </div>

          {booked && (
            <p className="rounded-r-control border-l-[3px] border-ok bg-ok-bg px-3 py-2 text-xs font-medium text-ok">
              Tienes reserva aquí, hoy a las {s.activeBooking!.arrival}, con tu espacio apartado aunque la torre se llene
            </p>
          )}
          {full && !booked && (
            <div className="rounded-r-control border-l-[3px] border-full bg-full-bg px-3 py-2 text-xs" role="status">
              <p className="font-semibold text-ink">{t.name} está llena ahora.</p>
              {alt && (
                <button type="button" onClick={() => nav.replace({ name: 'route', towerId: alt.id })} className="mt-1 font-semibold text-brand-deep underline underline-offset-2">
                  Ver ruta a {alt.name}, con {alt.free} libres
                </button>
              )}
            </div>
          )}

          {/* Pasos */}
          {steps && (
            <ol className="divide-y divide-line overflow-hidden rounded-panel border border-line bg-white" aria-label={mode === 'drive' ? 'Pasos en carro' : 'Pasos a pie'}>
              {steps.steps.map((st, i) => (
                <li key={i} className="flex items-start gap-3 px-4 py-2.5">
                  <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-plate ${st.type === 'arrive' ? 'bg-ink text-white' : 'bg-soft text-brand-deep'}`}>
                    <StepIcon type={st.type} className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1 text-sm leading-snug">{stepText(st, mode === 'drive' ? t.name : dest.label)}</span>
                  {st.meters > 0 && <span className="shrink-0 font-display text-sm font-semibold text-muted">{formatMeters(st.meters)}</span>}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      <div className="shrink-0 border-t border-line bg-white px-4 pb-3 pt-3">
        <div className="grid gap-2">
          <Button onClick={() => nav.replace({ name: 'navigate', towerId: t.id })} disabled={!drive}>
            <IconNavigate className="h-4 w-4" /> Iniciar guía
          </Button>
          {!booked && !full && (
            <Button variant="outline" onClick={() => nav.go({ name: 'reserve', towerId: t.id })}>
              Reservar, es opcional
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

function LegTab({ active, onClick, icon, label, value, sub, border }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string; value: string; sub: string; border?: boolean }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`relative px-3 py-2.5 text-left transition-colors ${border ? 'border-l border-line' : ''} ${active ? 'bg-soft' : 'hover:bg-surface'}`}
    >
      {active && <span className="absolute inset-x-0 top-0 h-[2px] bg-brand-dark" aria-hidden="true" />}
      <span className="flex items-center gap-1 text-[11px] text-muted">
        {icon} {label}
      </span>
      <span className="mt-0.5 block font-display text-2xl font-bold leading-none">{value}</span>
      <span className="text-xs text-muted">{sub}</span>
    </button>
  )
}
