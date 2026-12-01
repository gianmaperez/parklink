import { useEffect, useMemo, useState } from 'react'
import { CityMap, type View } from '../../components/CityMap'
import { IconCar, IconChevron, IconLocate, IconNavigate, IconPin, IconSearch, IconWalk, IconX } from '../../components/Icons'
import { LogoMark } from '../../components/Logo'
import { Button, SpacesSign } from '../../components/ui'
import { DESTINATIONS, ZONES, availability } from '../../data/towers'
import { formatMeters, formatMinutes, route } from '../../lib/route'
import { metrosAUnidades } from '../geo'
import { EXAMPLE_LOCATION, useStore } from '../store'
import type { Nav } from '../types'
import { LiveBadge, fitView } from './shared'

const SHEET_COLLAPSED = 232

export function MapHome({ nav }: { nav: Nav }) {
  const s = useStore()
  const [selectedId, setSelectedId] = useState<string>()
  const [expanded, setExpanded] = useState(false)
  const [picking, setPicking] = useState(false)
  const [locMenu, setLocMenu] = useState(false)
  const [destOpen, setDestOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [focus, setFocus] = useState<View & { key: number }>()

  const dest = DESTINATIONS[s.destination]
  const selected = selectedId ? s.tower(selectedId) : undefined

  // Torres por cercanía a tu destino; las llenas al final.
  const list = useMemo(() => {
    const byWalk = [...s.towers].sort((a, b) => s.travel[a.id].walk.seconds - s.travel[b.id].walk.seconds)
    return [...byWalk.filter((t) => t.free > 0), ...byWalk.filter((t) => t.free === 0)]
  }, [s.towers, s.travel])

  const preview = useMemo(() => (selected ? route(s.user.p, [selected.x, selected.y], 'drive') : null), [selected?.id, s.user.p])

  const focusOn = (pts: [number, number][], pad = 1.4) => setFocus({ ...fitView(pts, 1.15, pad), key: Date.now() })

  const select = (id: string) => {
    const t = s.tower(id)
    setSelectedId(id)
    setExpanded(false)
    const r = route(s.user.p, [t.x, t.y], 'drive')
    focusOn(r ? r.points : [s.user.p, [t.x, t.y]])
  }

  const useGps = () => {
    setLocMenu(false)
    s.pedirUbicacion()
  }

  // Cuando llega la primera posición real, centramos el mapa en ella.
  const enVivo = s.gps.state === 'activa' && s.user.source === 'gps'
  useEffect(() => {
    if (enVivo) setFocus({ x: s.user.p[0], y: s.user.p[1], w: 220, key: Date.now() })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enVivo])

  useEffect(() => {
    if (s.gps.state === 'fuera-del-area') {
      setNotice(`Estás a ${s.gps.kmAlArea?.toFixed(1)} km del área del mockup. Seguimos con la ubicación de ejemplo.`)
    } else if (s.gps.state === 'negada') {
      setNotice('Sin permiso de ubicación. Seguimos con la ubicación de ejemplo.')
    } else if (s.gps.state === 'sin-https') {
      setNotice('La ubicación solo funciona en páginas seguras. Abre el enlace publicado.')
    }
  }, [s.gps.state, s.gps.kmAlArea])

  const initial: View = { ...fitView([s.user.p, [dest.x, dest.y]], 1.15, 1.8) }
  const userLabel = enVivo ? 'Tu ubicación en vivo' : s.user.source === 'manual' ? 'Ubicación elegida' : 'Ubicación de ejemplo'

  return (
    <div className="relative h-full">
      <CityMap
        className="absolute inset-0"
        towers={s.towers}
        changed={s.changed}
        selectedId={selectedId}
        onSelectTower={select}
        user={s.user.p}
        userAccuracy={enVivo && s.gps.accuracy ? metrosAUnidades(s.gps.accuracy) : undefined}
        userLive={enVivo}
        destination={{ p: [dest.x, dest.y], label: dest.label }}
        routes={preview ? [{ points: preview.points, kind: 'drive' }] : []}
        initial={initial}
        focus={focus}
        bottomInset={SHEET_COLLAPSED}
        onTap={(p) => {
          if (picking) {
            s.setUser({ p, source: 'manual' })
            setPicking(false)
            setNotice('Listo. Calculamos las rutas desde ese punto.')
          } else if (selectedId) {
            setSelectedId(undefined)
          }
        }}
        extraControls={
          <button
            type="button"
            onClick={() => setLocMenu((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-control border border-line bg-white text-brand-deep shadow-sm hover:bg-surface"
            aria-label="Opciones de tu ubicación"
            aria-expanded={locMenu}
          >
            <IconLocate className="h-5 w-5" />
          </button>
        }
      />

      {/* Barra superior: destino y estado en vivo */}
      <div className="pointer-events-none absolute inset-x-0 top-0 space-y-2 p-3">
        <button
          type="button"
          onClick={() => setDestOpen(true)}
          className="pointer-events-auto flex w-full items-center gap-3 rounded-panel border border-line bg-white px-3 py-2.5 text-left shadow-sm"
        >
          <LogoMark className="h-6 w-5 shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-medium text-muted">¿A dónde vas? Ejemplo</span>
            <span className="block truncate font-display text-lg font-semibold leading-tight">{dest.label}</span>
          </span>
          <IconSearch className="h-5 w-5 shrink-0 text-muted" />
        </button>
        <div className="flex items-center justify-between gap-2">
          <span className="pointer-events-auto">
            <LiveBadge updatedAt={s.updatedAt} />
          </span>
          <span className="pointer-events-auto rounded-plate border border-line bg-white px-2 py-1 text-[11px] font-medium text-muted">
            Torres en puntos ilustrativos
          </span>
        </div>
        {picking && (
          <p className="pointer-events-auto flex items-center justify-between gap-2 rounded-control bg-ink px-3 py-2 text-xs font-medium text-white" role="status">
            Toca el mapa donde estás.
            <button type="button" onClick={() => setPicking(false)} className="font-semibold text-brand">
              Cancelar
            </button>
          </p>
        )}
        {notice && !picking && (
          <p className="pointer-events-auto flex items-start justify-between gap-2 rounded-control bg-ink px-3 py-2 text-xs text-white" role="status">
            {notice}
            <button type="button" onClick={() => setNotice('')} aria-label="Cerrar aviso" className="text-white/70">
              <IconX className="h-4 w-4" />
            </button>
          </p>
        )}
      </div>

      {/* Menú de ubicación */}
      {locMenu && (
        <div className="absolute right-3 z-20 w-60 overflow-hidden rounded-panel border border-line bg-white shadow-lg" style={{ bottom: SHEET_COLLAPSED + 120 }}>
          <p className="border-b border-line px-3 py-2 text-[11px] text-muted">Ahora: {userLabel}</p>
          <MenuItem onClick={useGps}>{enVivo ? 'Volver a centrar en mi ubicación' : 'Usar mi ubicación en vivo'}</MenuItem>
          <MenuItem
            onClick={() => {
              setLocMenu(false)
              setPicking(true)
              setSelectedId(undefined)
            }}
          >
            Elegir en el mapa
          </MenuItem>
          <MenuItem
            onClick={() => {
              setLocMenu(false)
              s.usarEjemplo()
              setFocus({ x: EXAMPLE_LOCATION[0], y: EXAMPLE_LOCATION[1], w: 260, key: Date.now() })
            }}
          >
            Volver a la ubicación de ejemplo
          </MenuItem>
          <MenuItem
            onClick={() => {
              setLocMenu(false)
              setFocus({ x: s.user.p[0], y: s.user.p[1], w: 200, key: Date.now() })
            }}
          >
            Centrar en mí
          </MenuItem>
        </div>
      )}

      {/* Panel inferior */}
      {selected && preview !== undefined ? (
        <TowerPreview
          key={selected.id}
          towerId={selected.id}
          driveText={preview ? `${formatMinutes(preview.seconds)} min en carro, ${formatMeters(preview.meters)}` : 'Sin ruta en carro'}
          onClose={() => setSelectedId(undefined)}
          onRoute={() => nav.go({ name: 'route', towerId: selected.id })}
          onDetail={() => nav.go({ name: 'detail', towerId: selected.id })}
        />
      ) : (
        <section
          aria-labelledby="sheet-title"
          className="sheet absolute inset-x-0 bottom-0 z-10 flex flex-col rounded-t-sheet border-t border-line bg-white shadow-[0_-6px_20px_rgba(10,15,20,0.08)]"
          style={{ height: expanded ? '78%' : SHEET_COLLAPSED }}
        >
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="flex shrink-0 flex-col items-center pt-2"
            aria-expanded={expanded}
            aria-label={expanded ? 'Bajar la lista de torres' : 'Ver todas las torres'}
          >
            <span className="h-1 w-10 rounded-full bg-line" aria-hidden="true" />
          </button>
          {s.activeBooking && (
            <button
              type="button"
              onClick={() => nav.go({ name: 'route', towerId: s.activeBooking!.towerId })}
              className="mx-3 mt-2 flex shrink-0 items-center gap-3 rounded-control bg-ink px-3 py-2 text-left text-white"
            >
              <IconNavigate className="h-5 w-5 shrink-0 text-brand" />
              <span className="min-w-0 flex-1 text-xs">
                <span className="block font-semibold">Tu reserva en {s.tower(s.activeBooking.towerId).name}</span>
                <span className="text-white/65">Hoy, {s.activeBooking.arrival}, toca para ver cómo llegar</span>
              </span>
              <IconChevron className="h-4 w-4 text-white/60" />
            </button>
          )}
          <div className="flex shrink-0 items-end justify-between px-4 pb-2 pt-2">
            <h2 id="sheet-title" className="font-display text-xl font-semibold">
              Torres cerca de tu destino
            </h2>
            <button type="button" onClick={() => setExpanded((v) => !v)} className="text-xs font-semibold text-brand-deep">
              {expanded ? 'Ver mapa' : 'Ver las 10'}
            </button>
          </div>
          <ul className="phone-scroll flex-1 divide-y divide-line overflow-y-auto border-t border-line">
            {list.map((t) => {
              const tr = s.travel[t.id]
              const full = availability(t) === 'full'
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => select(t.id)}
                    className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-surface ${full ? 'opacity-70' : ''}`}
                    aria-label={`${t.name}, ${full ? 'llena' : `${t.free} espacios libres`}, ${formatMinutes(tr.walk.seconds)} minutos a pie de tu destino. Ver en el mapa`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{t.name}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12px] text-muted">
                        <span className="inline-flex items-center gap-1">
                          <IconWalk className="h-3.5 w-3.5" />
                          <span className="font-display text-[14px] font-semibold text-ink">{formatMinutes(tr.walk.seconds)} min</span> de tu destino
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <IconCar className="h-3.5 w-3.5" />
                          {formatMinutes(tr.drive.seconds)} min desde ti
                        </span>
                      </p>
                    </div>
                    <SpacesSign tower={t} />
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {/* Elegir destino */}
      {destOpen && (
        <div className="absolute inset-0 z-30 flex flex-col bg-surface" role="dialog" aria-modal="true" aria-labelledby="dest-title">
          <div className="flex items-center gap-2 border-b border-line bg-white px-3 py-2">
            <button type="button" onClick={() => setDestOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-control hover:bg-surface" aria-label="Cerrar">
              <IconX className="h-5 w-5" />
            </button>
            <h2 id="dest-title" className="font-display text-lg font-semibold">
              ¿A dónde vas?
            </h2>
          </div>
          <p className="px-4 pb-2 pt-3 text-xs text-muted">Destinos de ejemplo, uno por zona.</p>
          <ul className="mx-3 divide-y divide-line overflow-hidden rounded-panel border border-line bg-white">
            {ZONES.map((z) => (
              <li key={z}>
                <button
                  type="button"
                  onClick={() => {
                    s.setDestination(z)
                    setDestOpen(false)
                    setSelectedId(undefined)
                    const d = DESTINATIONS[z]
                    setFocus({ ...fitView([s.user.p, [d.x, d.y]], 1.15, 1.8), key: Date.now() })
                  }}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-surface ${z === s.destination ? 'bg-soft' : ''}`}
                >
                  <IconPin className="h-5 w-5 shrink-0 text-brand-dark" />
                  <span className="flex-1">
                    <span className="block font-semibold">{DESTINATIONS[z].label}</span>
                    <span className="block text-xs text-muted">{z}</span>
                  </span>
                  {z === s.destination && <span className="text-xs font-semibold text-brand-deep">Actual</span>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function MenuItem({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="block w-full border-b border-line px-3 py-2.5 text-left text-sm font-medium last:border-b-0 hover:bg-surface">
      {children}
    </button>
  )
}

function TowerPreview({ towerId, driveText, onClose, onRoute, onDetail }: { towerId: string; driveText: string; onClose: () => void; onRoute: () => void; onDetail: () => void }) {
  const s = useStore()
  const t = s.tower(towerId)
  const tr = s.travel[t.id]
  const full = availability(t) === 'full'
  return (
    <section className="screen-in absolute inset-x-0 bottom-0 z-10 rounded-t-sheet border-t border-line bg-white px-4 pb-4 pt-3 shadow-[0_-6px_20px_rgba(10,15,20,0.08)]" aria-label={`${t.name}, vista previa`}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium text-muted">Torre en {t.zone}, ubicación ilustrativa</p>
          <h2 className="font-display text-2xl font-bold leading-tight">{t.name}</h2>
        </div>
        <SpacesSign tower={t} />
        <button type="button" onClick={onClose} className="-mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-control text-muted hover:bg-surface" aria-label="Cerrar">
          <IconX className="h-5 w-5" />
        </button>
      </div>
      <dl className="mt-3 grid grid-cols-2 divide-x divide-line rounded-control border border-line">
        <div className="px-3 py-2">
          <dt className="flex items-center gap-1 text-[11px] text-muted">
            <IconCar className="h-3.5 w-3.5" /> Desde ti
          </dt>
          <dd className="text-sm font-medium">{driveText}</dd>
        </div>
        <div className="px-3 py-2">
          <dt className="flex items-center gap-1 text-[11px] text-muted">
            <IconWalk className="h-3.5 w-3.5" /> A tu destino
          </dt>
          <dd className="text-sm font-medium">
            {formatMinutes(tr.walk.seconds)} min a pie, {formatMeters(tr.walk.meters)}
          </dd>
        </div>
      </dl>
      {full && <p className="mt-2 text-xs text-muted">Está llena ahora. Puedes ver la ruta, pero no entrar sin reserva.</p>}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button onClick={onRoute}>
          <IconNavigate className="h-4 w-4" /> Cómo llegar
        </Button>
        <Button variant="outline" onClick={onDetail}>
          Ver torre
        </Button>
      </div>
    </section>
  )
}
