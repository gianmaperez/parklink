import { useEffect, useMemo, useRef, useState } from 'react'
import { CityMap } from '../../components/CityMap'
import { IconPause, IconPlay, IconWalk, IconX } from '../../components/Icons'
import { Button, SpacesSign } from '../../components/ui'
import { DESTINATIONS, availability, nearestWithSpace } from '../../data/towers'
import { formatMeters, formatMinutes, pointAt, route, stepText } from '../../lib/route'
import { useStore } from '../store'
import type { Nav } from '../types'
import { StepIcon, fitView } from './shared'

/** La guía simulada recorre la ruta completa en unos 40 segundos, sin importar el largo. */
const SIM_SECONDS = 40

function clock(d: Date) {
  let h = d.getHours()
  const m = d.getMinutes()
  const ap = h >= 12 ? 'p. m.' : 'a. m.'
  h = h % 12 || 12
  return `${h}:${String(m).padStart(2, '0')} ${ap}`
}

export function Navigate({ towerId, nav }: { towerId: string; nav: Nav }) {
  const s = useStore()
  const t = s.tower(towerId)
  const dest = DESTINATIONS[s.destination]
  // La ruta se calcula una vez al iniciar la guía.
  const [start] = useState(() => s.user.p)
  const r = useMemo(() => route(start, [t.x, t.y], 'drive'), [t.id])
  const walk = useMemo(() => route([t.x, t.y], [dest.x, dest.y], 'walk'), [t.id, s.destination])

  const [m, setM] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [dismissFull, setDismissFull] = useState(false)
  const last = useRef<number>(0)

  const total = r?.meters ?? 0
  const arrived = !!r && m >= total

  useEffect(() => {
    if (!r || !playing || arrived) return
    let raf = 0
    last.current = performance.now()
    const speed = total / SIM_SECONDS
    const tick = (now: number) => {
      const dt = (now - last.current) / 1000
      last.current = now
      setM((x) => Math.min(total, x + dt * speed))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [r, playing, arrived, total])

  if (!r) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 bg-ink p-6 text-center text-white">
        <p className="font-display text-2xl font-bold">No encontramos una ruta en carro</p>
        <Button variant="outline-dark" onClick={nav.back}>
          Volver
        </Button>
      </div>
    )
  }

  const pos = pointAt(r, m)
  const next = r.steps.find((st) => st.at > m + 8) ?? r.steps[r.steps.length - 1]
  const toNext = Math.max(0, next.at - m)
  const remainS = r.seconds * (1 - m / total)
  const eta = new Date(Date.now() + remainS * 1000)

  const done = r.points.slice(0, pos.i + 1).concat([pos.p])
  const rest = [pos.p as [number, number]].concat(r.points.slice(pos.i + 1))

  const booked = s.activeBooking?.towerId === t.id ? s.activeBooking : undefined
  const full = availability(t) === 'full'
  const alt = full && !booked ? nearestWithSpace(t, s.towers) : undefined

  return (
    <div className="relative h-full bg-ink">
      <CityMap
        className="absolute inset-0"
        towers={s.towers}
        changed={s.changed}
        selectedId={t.id}
        user={pos.p}
        userHeading={pos.angle}
        destination={{ p: [dest.x, dest.y], label: dest.label }}
        routes={[
          ...(arrived && walk ? [{ points: walk.points, kind: 'walk' as const }] : []),
          { points: done, kind: 'done' as const },
          { points: rest, kind: 'drive' as const },
        ]}
        initial={{ x: pos.p[0], y: pos.p[1], w: 120 }}
        follow={arrived ? undefined : { x: pos.p[0], y: pos.p[1], w: 120 }}
        focus={arrived && walk ? { ...fitView([...walk.points, pos.p], 1.1, 1.6), key: 'arrived' } : undefined}
        bottomInset={arrived ? 300 : 120}
        controls={arrived}
        ariaLabel={`Guía hacia ${t.name}`}
      />

      {/* Próxima maniobra */}
      {!arrived && (
        <div className="absolute inset-x-3 top-3 flex items-center gap-3 rounded-panel bg-ink px-4 py-3 text-white shadow-lg" role="status" aria-live="polite">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-brand text-ink">
            <StepIcon type={next.type} className="h-7 w-7" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-3xl font-bold leading-none">{formatMeters(toNext)}</p>
            <p className="mt-0.5 truncate text-sm text-white/85">{stepText(next, t.name)}</p>
          </div>
        </div>
      )}

      {/* La torre se llenó mientras llegabas */}
      {!arrived && full && !booked && !dismissFull && (
        <div className="absolute inset-x-3 top-[92px] rounded-panel border border-warn/40 bg-white p-3 text-ink shadow-lg" role="alert">
          <p className="text-sm font-semibold">{t.name} se llenó mientras llegabas.</p>
          <div className="mt-2 flex gap-2">
            {alt && (
              <Button className="!min-h-10 flex-1 text-sm" onClick={() => nav.replace({ name: 'navigate', towerId: alt.id })}>
                Ir a {alt.name} ({alt.free} libres)
              </Button>
            )}
            <Button variant="outline" className="!min-h-10 text-sm" onClick={() => setDismissFull(true)}>
              Seguir igual
            </Button>
          </div>
        </div>
      )}

      {/* Barra inferior */}
      {!arrived ? (
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 border-t border-white/10 bg-ink px-4 pb-4 pt-3 text-white">
          <div className="min-w-0 flex-1">
            <p className="font-display text-3xl font-bold leading-none">
              {formatMinutes(remainS)} min
              <span className="ml-2 text-lg font-semibold text-white/60">{formatMeters(total - m)}</span>
            </p>
            <p className="mt-1 text-xs text-white/65">
              Llegas a {t.name} a las {clock(eta)} (guía simulada)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="flex h-11 w-11 items-center justify-center rounded-control border border-white/20 hover:bg-white/10"
            aria-label={playing ? 'Pausar la guía' : 'Seguir la guía'}
          >
            {playing ? <IconPause className="h-5 w-5" /> : <IconPlay className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={nav.back}
            className="flex h-11 w-11 items-center justify-center rounded-control bg-white/10 hover:bg-white/20"
            aria-label="Salir de la guía"
          >
            <IconX className="h-5 w-5" />
          </button>
        </div>
      ) : (
        <section className="confirm-in absolute inset-x-0 bottom-0 rounded-t-sheet bg-white px-4 pb-4 pt-4 text-ink" aria-labelledby="arrived-title" role="status">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-muted">Llegaste</p>
              <h2 id="arrived-title" className="font-display text-3xl font-bold leading-tight">
                {t.name}
              </h2>
            </div>
            <SpacesSign tower={t} />
          </div>
          {walk && (
            <p className="mt-2 flex items-center gap-2 rounded-control bg-surface px-3 py-2 text-sm">
              <IconWalk className="h-4 w-4 shrink-0 text-brand-dark" />
              <span>
                Desde aquí, <span className="font-display text-base font-semibold">{formatMinutes(walk.seconds)} min</span> a pie hasta {dest.label}.
              </span>
            </p>
          )}
          <div className="mt-3 grid gap-2">
            {booked ? (
              <Button onClick={() => nav.replace({ name: 'confirm', booking: booked, view: true })}>Mostrar mi QR de acceso</Button>
            ) : full ? (
              <>
                <p className="text-xs text-muted">La torre está llena ahora. No puedes entrar sin reserva.</p>
                {alt && (
                  <Button onClick={() => nav.replace({ name: 'navigate', towerId: alt.id })}>
                    Ir a {alt.name}, con {alt.free} libres
                  </Button>
                )}
              </>
            ) : (
              <Button onClick={() => nav.replace({ name: 'direct', towerId: t.id })}>Entrar sin reserva en el kiosco</Button>
            )}
            <Button variant="outline" onClick={nav.home}>
              Volver al mapa
            </Button>
          </div>
        </section>
      )}
    </div>
  )
}
