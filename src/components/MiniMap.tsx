import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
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
import { DESTINATIONS, TOWERS, UNITS_PER_METER, WALK_M_PER_MIN, ZONES, availability, type Zone } from '../data/towers'

const PIN_FILL = { available: '#2E7D32', few: '#D9731A', full: '#8A949C' } as const
const NS = { vectorEffect: 'non-scaling-stroke' as const }

interface MiniMapProps {
  /** Destino del conductor. Con mode="zoom", el mapa se centra ahí. */
  destination?: Zone
  selectedId?: string
  onSelect?: (id: string) => void
  /** full: toda el área de las 5 zonas. zoom: acercado alrededor del destino. */
  mode?: 'full' | 'zoom'
  /** Ancho aproximado en pantalla, en px. Sirve para que pines y textos tengan tamaño constante. */
  pxWidth?: number
  className?: string
}

/** Mapa de Santo Domingo con datos de OpenStreetMap. Las torres son ubicaciones ilustrativas. */
export function MiniMap({ destination, selectedId, onSelect, mode = 'full', pxWidth = 600, className = '' }: MiniMapProps) {
  const dest = destination ? DESTINATIONS[destination] : undefined
  const ref = useRef<HTMLDivElement>(null)
  const [measured, setMeasured] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setMeasured(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // Tamaño real en pantalla. En pantallas angostas, el mapa completo usa pines un poco más chicos para que no se amontonen.
  const px = measured || pxWidth

  // Vista
  let vx = 110, vy = 95, vw = 840, vh = 420
  if (mode === 'zoom' && dest) {
    vw = 430
    vh = Math.round(vw * 0.8)
    vx = Math.min(Math.max(dest.x - vw / 2, 0), MAP_W - vw)
    vy = Math.min(Math.max(dest.y - vh / 2, 0), MAP_H - vh)
  }
  const u = (vw / px) * (px < 420 && mode === 'full' ? 0.85 : 1) // unidades del mapa por px en pantalla
  const thin = mode === 'full' ? 0.8 : 1

  // Radio de 10 min a pie (en línea recta, descontando que las calles no son rectas)
  const walkR = ((10 * WALK_M_PER_MIN) / 1.25) * UNITS_PER_METER

  const towerKey = (id: string) => (e: KeyboardEvent) => {
    if (onSelect && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault()
      onSelect(id)
    }
  }

  return (
    <div ref={ref} className={`relative ${className}`}>
      <svg
        viewBox={`${vx} ${vy} ${vw} ${vh}`}
        className="block h-auto w-full"
        role="group"
        aria-label={`Mapa de Santo Domingo con las 10 torres de ejemplo${dest ? `. Tu destino: ${dest.label}` : ''}. Ubicaciones ilustrativas.`}
      >
        <rect x={vx} y={vy} width={vw} height={vh} fill="#EEF2F3" />
        <path d={PARKS} fill="#D7ECDC" />
        <path d={SEA} fill="#BFE7EF" />
        <path d={WATER} fill="#BFE7EF" />
        <path d={RIVER} fill="none" stroke="#BFE7EF" strokeWidth={5 * thin} strokeLinecap="round" {...NS} />
        <path d={COAST} fill="none" stroke="#A9DCE6" strokeWidth={1} {...NS} />

        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={ROADS_MINOR} stroke="#FFFFFF" strokeWidth={0.9 * thin} {...NS} />
          <path d={ROADS_TERTIARY} stroke="#FFFFFF" strokeWidth={1.6 * thin} {...NS} />
          <path d={ROADS_SECONDARY} stroke="#D3DCE0" strokeWidth={3.2 * thin} {...NS} />
          <path d={ROADS_SECONDARY} stroke="#FFFFFF" strokeWidth={2.2 * thin} {...NS} />
          <path d={ROADS_MAJOR} stroke="#BCC8CE" strokeWidth={4.6 * thin} {...NS} />
          <path d={ROADS_MAJOR} stroke="#FFFFFF" strokeWidth={3.2 * thin} {...NS} />
        </g>

        {/* Nombres de avenidas */}
        <g fontSize={8.5 * u} fill="#6B7780" fontWeight={500} textAnchor="middle" style={{ paintOrder: 'stroke' }} stroke="#EEF2F3" strokeWidth={3 * u} aria-hidden="true">
          {STREET_LABELS.map((l) => (
            <text key={l.text} x={l.x} y={l.y} dy={3 * u} transform={`rotate(${l.angle} ${l.x} ${l.y})`}>
              {l.text}
            </text>
          ))}
        </g>

        {/* Radio a pie alrededor del destino */}
        {dest && mode === 'zoom' && (
          <g aria-hidden="true">
            <circle cx={dest.x} cy={dest.y} r={walkR} fill="#01CBDB" fillOpacity={0.07} stroke="#008BA3" strokeWidth={1.2} strokeDasharray="4 4" {...NS} />
            <text
              x={dest.x}
              y={dest.y - walkR - 4 * u}
              textAnchor="middle"
              fontSize={9 * u}
              fontWeight={700}
              fill="#00707F"
              stroke="#EEF2F3"
              strokeWidth={3 * u}
              style={{ paintOrder: 'stroke' }}
            >
              10 min a pie
            </text>
          </g>
        )}

        {/* Nombres de los sectores */}
        <g aria-hidden="true" textAnchor="middle" fontWeight={800} fill="#0A0F14" stroke="#FFFFFF" strokeWidth={3.5 * u} style={{ paintOrder: 'stroke' }} letterSpacing={0.6 * u}>
          {ZONES.map((z) => {
            const c = DESTINATIONS[z]
            const isDest = z === destination
            // Acercado, el nombre del sector del destino choca con los pines; la tarjeta de destino ya lo dice.
            if (isDest && mode === 'zoom') return null
            return (
              // La Zona Colonial está pegada al borde este del mapa: su nombre va a la izquierda del centro.
              <text key={z} x={c.x - (z === 'Zona Colonial' && !isDest ? 8 * u : 0)} y={c.y - (isDest ? 14 : 0) * u} dy={4 * u} fontSize={(isDest ? 11 : 10) * u} fillOpacity={isDest ? 1 : 0.8} textAnchor={z === 'Zona Colonial' && !isDest ? 'end' : undefined}>
                {z.toUpperCase()}
              </text>
            )
          })}
        </g>

        {/* Torres */}
        {TOWERS.map((t) => {
          const a = availability(t)
          const sel = t.id === selectedId
          const s = 15 * u
          const label = `${t.name}: ${t.free === 0 ? 'llena' : `${t.free} espacios libres`}, ejemplo`
          return (
            <g
              key={t.id}
              transform={`translate(${t.x} ${t.y})`}
              onClick={onSelect ? () => onSelect(t.id) : undefined}
              onKeyDown={towerKey(t.id)}
              role={onSelect ? 'button' : 'img'}
              tabIndex={onSelect ? 0 : undefined}
              aria-label={onSelect ? `${label}. Ver detalle` : label}
              style={onSelect ? { cursor: 'pointer' } : undefined}
              className="outline-none [&:focus-visible>rect:first-of-type]:stroke-[#01CBDB]"
            >
              <title>{label}</title>
              {sel && <circle r={s * 0.95} fill="none" stroke="#01CBDB" strokeWidth={2.5} {...NS} />}
              <rect x={-s / 2 - 1.5 * u} y={-s / 2 - 1.5 * u} width={s + 3 * u} height={s + 3 * u} rx={5 * u} fill="#FFFFFF" stroke="transparent" strokeWidth={2} {...NS} />
              <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={4 * u} fill={PIN_FILL[a]} />
              <text y={3.6 * u} textAnchor="middle" fontSize={10 * u} fontWeight={800} fill="#FFFFFF">
                P
              </text>
            </g>
          )
        })}

        {/* Destino */}
        {dest && (
          <g transform={`translate(${dest.x} ${dest.y})`} aria-hidden="true">
            <circle r={9 * u} fill="#01CBDB" fillOpacity={0.3} />
            <circle r={5 * u} fill="#0A0F14" stroke="#FFFFFF" strokeWidth={2} {...NS} />
          </g>
        )}
      </svg>
      <span className="pointer-events-none absolute bottom-1 right-1.5 rounded bg-white/80 px-1 text-[9px] leading-tight text-muted">
        © OpenStreetMap
      </span>
    </div>
  )
}
