import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import {
  COAST,
  MAP_H,
  MAP_W,
  PARKS,
  RIVER,
  ROADS_MAJOR,
  ROADS_MINOR,
  ROADS_SECONDARY,
  ROADS_TERTIARY,
  SEA,
  STREET_LABELS,
  WATER,
} from '../data/cityMap'
import { DESTINATIONS, ZONES, availability, type Tower } from '../data/towers'
import type { Pt } from '../lib/route'

const NS = { vectorEffect: 'non-scaling-stroke' as const }
const PIN = { available: '#2E7D32', few: '#D9731A', full: '#8A949C' } as const
const MIN_W = 40
const MAX_W = 1100

export interface View {
  x: number
  y: number
  w: number
}

export interface MapRoute {
  points: Pt[]
  kind: 'drive' | 'walk' | 'done'
}

interface CityMapProps {
  towers: Tower[]
  selectedId?: string
  onSelectTower?: (id: string) => void
  user?: Pt
  /** Rumbo en radianes: dibuja una flecha de navegación en lugar del punto. */
  userHeading?: number
  /** Precisión del GPS en unidades del mapa: dibuja el halo de incertidumbre. */
  userAccuracy?: number
  /** La posición viene del GPS y se está actualizando: el punto late. */
  userLive?: boolean
  destination?: { p: Pt; label: string }
  routes?: MapRoute[]
  /** Vista inicial. */
  initial: View
  /** Cambia la key para mover la cámara a esta vista con animación. */
  focus?: View & { key: string | number }
  /** Cámara fija sobre un punto (modo navegación). Desactiva el arrastre. */
  follow?: View
  /** Píxeles tapados abajo por un panel: el centro se corre hacia arriba. */
  bottomInset?: number
  onTap?: (p: Pt) => void
  changed?: Set<string>
  controls?: boolean
  /** Botones extra junto al zoom. */
  extraControls?: ReactNode
  className?: string
  ariaLabel?: string
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/**
 * Mapa interactivo de Santo Domingo con datos de OpenStreetMap embebidos.
 * Las torres están en puntos ilustrativos, no en direcciones reales.
 */
export function CityMap({
  towers,
  selectedId,
  onSelectTower,
  user,
  userHeading,
  userAccuracy,
  userLive,
  destination,
  routes = [],
  initial,
  focus,
  follow,
  bottomInset = 0,
  onTap,
  changed,
  controls = true,
  extraControls,
  className = '',
  ariaLabel = 'Mapa de Santo Domingo con las torres de ejemplo',
}: CityMapProps) {
  const box = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const [size, setSize] = useState({ w: 360, h: 600 })
  const [view, setView] = useState<View>(initial)
  const viewRef = useRef(view)
  viewRef.current = view
  const anim = useRef<number>(0)

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: Math.max(1, e.contentRect.width), h: Math.max(1, e.contentRect.height) }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const animateTo = (target: View) => {
    cancelAnimationFrame(anim.current)
    const from = viewRef.current
    const t0 = performance.now()
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const D = reduce ? 0 : 420
    const step = (t: number) => {
      const k = D ? Math.min(1, (t - t0) / D) : 1
      const e = 1 - Math.pow(1 - k, 3)
      setView({ x: from.x + (target.x - from.x) * e, y: from.y + (target.y - from.y) * e, w: from.w + (target.w - from.w) * e })
      if (k < 1) anim.current = requestAnimationFrame(step)
    }
    anim.current = requestAnimationFrame(step)
  }

  useEffect(() => {
    if (focus) animateTo({ x: focus.x, y: focus.y, w: clamp(focus.w, MIN_W, MAX_W) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus?.key])
  useEffect(() => () => cancelAnimationFrame(anim.current), [])

  const v = follow ?? view
  const pw = size.w
  const ph = size.h
  const u = v.w / pw // unidades del mapa por píxel
  const vh = v.w * (ph / pw)
  // El centro se corre hacia arriba si un panel tapa la parte de abajo.
  const shift = (bottomInset / 2) * u
  const vx = v.x - v.w / 2
  const vy = v.y - vh / 2 + shift

  // Gestos: arrastrar, pellizcar y rueda
  const ptrs = useRef(new Map<number, { x: number; y: number }>())
  const gest = useRef<{ moved: boolean; sx: number; sy: number; dist?: number; w0?: number; mid?: Pt }>({ moved: false, sx: 0, sy: 0 })

  const toMap = (clientX: number, clientY: number): Pt => {
    const r = svgRef.current!.getBoundingClientRect()
    return [vx + ((clientX - r.left) / r.width) * v.w, vy + ((clientY - r.top) / r.height) * vh]
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (follow) return
    cancelAnimationFrame(anim.current)
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (ptrs.current.size === 1) gest.current = { moved: false, sx: e.clientX, sy: e.clientY }
    if (ptrs.current.size === 2) {
      const [a, b] = [...ptrs.current.values()]
      gest.current.dist = Math.hypot(b.x - a.x, b.y - a.y)
      gest.current.w0 = viewRef.current.w
      gest.current.mid = toMap((a.x + b.x) / 2, (a.y + b.y) / 2)
      gest.current.moved = true
    }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const prev = ptrs.current.get(e.pointerId)
    if (!prev || follow) return
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (ptrs.current.size === 1) {
      if (!gest.current.moved && Math.hypot(e.clientX - gest.current.sx, e.clientY - gest.current.sy) > 6) {
        gest.current.moved = true
        svgRef.current?.setPointerCapture(e.pointerId)
      }
      if (!gest.current.moved) return
      const k = viewRef.current.w / pw
      setView((s) => ({ ...s, x: clamp(s.x - (e.clientX - prev.x) * k, 0, MAP_W), y: clamp(s.y - (e.clientY - prev.y) * k, 0, MAP_H) }))
    } else if (ptrs.current.size === 2 && gest.current.dist && gest.current.mid) {
      const [a, b] = [...ptrs.current.values()]
      const d = Math.hypot(b.x - a.x, b.y - a.y)
      const nw = clamp((gest.current.w0! * gest.current.dist) / d, MIN_W, MAX_W)
      zoomAround(gest.current.mid, nw)
    }
  }
  const onPointerUp = (e: React.PointerEvent) => {
    ptrs.current.delete(e.pointerId)
    if (ptrs.current.size < 2) gest.current.dist = undefined
  }

  const zoomAround = (p: Pt, nw: number) => {
    setView((s) => {
      const f = nw / s.w
      return { w: nw, x: clamp(p[0] + (s.x - p[0]) * f, 0, MAP_W), y: clamp(p[1] + (s.y - p[1]) * f, 0, MAP_H) }
    })
  }

  useEffect(() => {
    const el = svgRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (follow) return
      e.preventDefault()
      const r = el.getBoundingClientRect()
      const s = viewRef.current
      const h = s.w * (r.height / r.width)
      const p: Pt = [s.x - s.w / 2 + ((e.clientX - r.left) / r.width) * s.w, s.y - h / 2 + ((e.clientY - r.top) / r.height) * h]
      zoomAround(p, clamp(s.w * Math.exp(e.deltaY * 0.0015), MIN_W, MAX_W))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [follow])

  const onClick = (e: React.MouseEvent) => {
    if (gest.current.moved) return
    onTap?.(toMap(e.clientX, e.clientY))
  }

  const zoomBtn = (f: number) => animateTo({ ...viewRef.current, w: clamp(viewRef.current.w * f, MIN_W, MAX_W) })

  const near = v.w < 520
  const veryNear = v.w < 200

  return (
    <div ref={box} className={`${className.split(' ').some((c) => c === 'absolute' || c === 'fixed') ? '' : 'relative '}overflow-hidden bg-[#EEF2F3] ${className}`}>
      <svg
        ref={svgRef}
        viewBox={`${vx} ${vy} ${v.w} ${vh}`}
        className={`block h-full w-full touch-none select-none ${follow ? '' : 'cursor-grab active:cursor-grabbing'}`}
        role="group"
        aria-label={`${ariaLabel}. Ubicaciones ilustrativas.`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={onClick}
      >
        <rect x={-500} y={-500} width={MAP_W + 1000} height={MAP_H + 1000} fill="#EEF2F3" />
        <path d={PARKS} fill="#D7ECDC" />
        <path d={SEA} fill="#BFE7EF" />
        <path d={WATER} fill="#BFE7EF" />
        <path d={RIVER} fill="none" stroke="#BFE7EF" strokeWidth={5} strokeLinecap="round" {...NS} />
        <path d={COAST} fill="none" stroke="#A9DCE6" strokeWidth={1} {...NS} />

        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={ROADS_MINOR} stroke="#FFFFFF" strokeWidth={near ? 2.2 : 0.8} {...NS} />
          <path d={ROADS_TERTIARY} stroke="#FFFFFF" strokeWidth={near ? 3.4 : 1.4} {...NS} />
          <path d={ROADS_SECONDARY} stroke="#D3DCE0" strokeWidth={near ? 6 : 3} {...NS} />
          <path d={ROADS_SECONDARY} stroke="#FFFFFF" strokeWidth={near ? 4.4 : 2} {...NS} />
          <path d={ROADS_MAJOR} stroke="#BCC8CE" strokeWidth={near ? 8 : 4.4} {...NS} />
          <path d={ROADS_MAJOR} stroke="#FFFFFF" strokeWidth={near ? 6 : 3} {...NS} />
        </g>

        {/* Rutas */}
        {routes.map((r, i) => {
          const d = 'M' + r.points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')
          if (r.kind === 'walk')
            return (
              <path key={i} d={d} fill="none" stroke="#00707F" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0.1 7" {...NS} />
            )
          const color = r.kind === 'done' ? '#9AA6AF' : '#00707F'
          return (
            <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={d} stroke="#FFFFFF" strokeWidth={9} {...NS} />
              <path d={d} stroke={color} strokeWidth={5.5} {...NS} />
            </g>
          )
        })}

        {near && (
          <g fontSize={10.5 * u} fill="#5F6B76" fontWeight={500} textAnchor="middle" style={{ paintOrder: 'stroke' }} stroke="#EEF2F3" strokeWidth={3 * u} aria-hidden="true">
            {STREET_LABELS.map((l) => (
              <text key={l.text} x={l.x} y={l.y} dy={3.5 * u} transform={`rotate(${l.angle} ${l.x} ${l.y})`}>
                {l.text}
              </text>
            ))}
          </g>
        )}

        {!veryNear && (
          <g aria-hidden="true" textAnchor="middle" fontWeight={700} fill="#0A0F14" fillOpacity={0.72} stroke="#FFFFFF" strokeWidth={3.5 * u} style={{ paintOrder: 'stroke' }} letterSpacing={1 * u} fontSize={11 * u}>
            {ZONES.map((z) => {
              const c = DESTINATIONS[z]
              // El nombre de la zona del destino choca con su etiqueta cuando el mapa está cerca.
              if (near && destination && Math.hypot(destination.p[0] - c.x, destination.p[1] - c.y) < 30) return null
              return (
                <text key={z} x={c.x} y={c.y - 26 * u}>
                  {z.toUpperCase()}
                </text>
              )
            })}
          </g>
        )}

        {/* Destino */}
        {destination && (
          <g transform={`translate(${destination.p[0]} ${destination.p[1]})`} aria-hidden="true">
            <path d={`M0 0 L${-7 * u} ${-12 * u} A${8.5 * u} ${8.5 * u} 0 1 1 ${7 * u} ${-12 * u} Z`} fill="#0A0F14" stroke="#FFFFFF" strokeWidth={1.5} {...NS} />
            <circle cy={-17 * u} r={3.2 * u} fill="#FFFFFF" />
            {near && (
              <text y={-31 * u} textAnchor="middle" fontSize={11 * u} fontWeight={700} fill="#0A0F14" stroke="#FFFFFF" strokeWidth={3.5 * u} style={{ paintOrder: 'stroke' }}>
                {destination.label}
              </text>
            )}
          </g>
        )}

        {/* Torres */}
        {towers.map((t) => (
          <TowerPin
            key={t.id}
            t={t}
            u={u}
            compact={!near}
            selected={t.id === selectedId}
            pulse={changed?.has(t.id) ?? false}
            onSelect={onSelectTower}
          />
        ))}

        {/* Tu ubicación */}
        {user && (
          <g transform={`translate(${user[0]} ${user[1]})`} aria-hidden="true">
            {userHeading === undefined ? (
              <>
                {/* Halo de precisión del GPS: hasta dónde puede estar realmente el conductor. */}
                {userAccuracy !== undefined && userAccuracy > 0 && (
                  <circle r={Math.min(userAccuracy, 400 * u)} fill="#01CBDB" fillOpacity={0.1} stroke="#01CBDB" strokeOpacity={0.35} strokeWidth={1 * u} />
                )}
                <circle r={16 * u} fill="#01CBDB" fillOpacity={0.18} className={userLive ? 'live-dot' : undefined} />
                <circle r={7 * u} fill="#01CBDB" stroke="#FFFFFF" strokeWidth={3} {...NS} />
              </>
            ) : (
              <g transform={`rotate(${(userHeading * 180) / Math.PI + 90})`}>
                <circle r={18 * u} fill="#01CBDB" fillOpacity={0.2} />
                <path d={`M0 ${-11 * u} L${8 * u} ${9 * u} L0 ${4.5 * u} L${-8 * u} ${9 * u} Z`} fill="#0A0F14" stroke="#FFFFFF" strokeWidth={2.5} strokeLinejoin="round" {...NS} />
              </g>
            )}
          </g>
        )}
      </svg>

      <span className="pointer-events-none absolute bottom-1 left-1.5 rounded-[2px] bg-white/85 px-1 text-[9px] leading-tight text-muted" style={{ bottom: bottomInset + 4 }}>
        © OpenStreetMap
      </span>

      {controls && !follow && (
        <div className="absolute right-3 flex flex-col gap-2" style={{ bottom: bottomInset + 12 }}>
          {extraControls}
          <div className="flex flex-col overflow-hidden rounded-control border border-line bg-white shadow-sm">
            <button type="button" onClick={() => zoomBtn(0.6)} className="flex h-10 w-10 items-center justify-center text-lg font-semibold text-ink hover:bg-surface" aria-label="Acercar el mapa">
              +
            </button>
            <span className="h-px bg-line" />
            <button type="button" onClick={() => zoomBtn(1.6)} className="flex h-10 w-10 items-center justify-center text-lg font-semibold text-ink hover:bg-surface" aria-label="Alejar el mapa">
              −
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function TowerPin({ t, u, compact, selected, pulse, onSelect }: { t: Tower; u: number; compact: boolean; selected: boolean; pulse: boolean; onSelect?: (id: string) => void }) {
  const a = availability(t)
  const label = `${t.name}: ${t.free === 0 ? 'llena' : `${t.free} espacios libres`}, ejemplo`
  const H = (selected ? 26 : 22) * u
  const P = H // cuadro de la P
  const text = t.free === 0 ? 'Llena' : String(t.free)
  const numW = compact ? 0 : (t.free === 0 ? 34 : 8 + text.length * 7.6) * u * (selected ? 1.15 : 1)
  const W = P + numW
  const r = 4 * u
  const handle = (e: React.SyntheticEvent) => {
    e.stopPropagation()
    onSelect?.(t.id)
  }
  return (
    <g
      transform={`translate(${t.x} ${t.y})`}
      onClick={onSelect ? handle : undefined}
      onPointerUp={(e) => onSelect && e.stopPropagation()}
      onKeyDown={(e) => {
        if (onSelect && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          handle(e)
        }
      }}
      role={onSelect ? 'button' : 'img'}
      tabIndex={onSelect ? 0 : undefined}
      aria-label={onSelect ? `${label}. Ver torre` : label}
      style={onSelect ? { cursor: 'pointer' } : undefined}
      className="outline-none [&:focus-visible>.pin-body]:stroke-[#01CBDB]"
    >
      <title>{label}</title>
      {pulse && <circle className="pin-pulse" r={14 * u} cy={-H / 2 - 5 * u} fill={PIN[a]} />}
      {/* Pata del pin */}
      <path d={`M${-4 * u} ${-6 * u} L0 0 L${4 * u} ${-6 * u} Z`} fill={selected ? '#0A0F14' : PIN[a]} />
      <g transform={`translate(${-W / 2} ${-H - 5 * u})`}>
        <rect className="pin-body" x={0} y={0} width={W} height={H} rx={r} fill="#FFFFFF" stroke={selected ? '#0A0F14' : '#FFFFFF'} strokeWidth={selected ? 2.5 : 2} {...NS} />
        <rect x={0} y={0} width={P} height={H} rx={r} fill={PIN[a]} />
        {!compact && <rect x={P - r} y={0} width={r} height={H} fill={PIN[a]} />}
        <text x={P / 2} y={H / 2} dy={4.3 * u * (selected ? 1.15 : 1)} textAnchor="middle" fontSize={13 * u * (selected ? 1.15 : 1)} fontWeight={800} fill="#FFFFFF">
          P
        </text>
        {!compact && (
          <text
            x={P + numW / 2}
            y={H / 2}
            dy={4.6 * u * (selected ? 1.15 : 1)}
            textAnchor="middle"
            fontSize={(t.free === 0 ? 11 : 14) * u * (selected ? 1.15 : 1)}
            fontWeight={700}
            fontFamily="Barlow Semi Condensed, Inter, sans-serif"
            fill={a === 'full' ? '#5F6B76' : '#0A0F14'}
          >
            {text}
          </text>
        )}
      </g>
    </g>
  )
}
