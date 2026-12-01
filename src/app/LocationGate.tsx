import { useEffect, useState } from 'react'
import { IconLocate } from '../components/Icons'
import { Button } from '../components/ui'
import { LogoMark } from '../components/Logo'
import { AREA_LABEL } from './geo'
import { useStore } from './store'

/**
 * Lo primero que ve el conductor al abrir la app: le explicamos para qué queremos
 * la ubicación y la pedimos desde un botón suyo. Pedirla con un gesto del usuario,
 * y no sola al cargar, hace que el navegador muestre el permiso de forma fiable y
 * que se entienda por qué se pide.
 */
export function LocationGate({ onListo }: { onListo: () => void }) {
  const s = useStore()
  const { state } = s.gps
  const [intentado, setIntentado] = useState(false)

  // En cuanto la ubicación queda activa, entramos al mapa.
  useEffect(() => {
    if (intentado && state === 'activa') {
      const id = setTimeout(onListo, 450)
      return () => clearTimeout(id)
    }
  }, [intentado, state, onListo])

  const pedir = () => {
    setIntentado(true)
    s.pedirUbicacion()
  }
  const seguirConEjemplo = () => {
    s.usarEjemplo()
    onListo()
  }

  const mensaje = (() => {
    if (!intentado) return null
    switch (state) {
      case 'pidiendo':
        return { tono: 'info', t: 'Buscando tu ubicación. Acepta el permiso que muestra el navegador.' }
      case 'activa':
        return { tono: 'ok', t: 'Listo. Te ubicamos en el mapa.' }
      case 'fuera-del-area':
        return {
          tono: 'warn',
          t: `Te encontramos, pero estás a ${s.gps.kmAlArea?.toFixed(1)} km del área que cubre este mockup (${AREA_LABEL}). Puedes seguir con la ubicación de ejemplo y la app funciona igual.`,
        }
      case 'negada':
        return { tono: 'warn', t: 'No diste permiso de ubicación. Puedes seguir con la ubicación de ejemplo, o activarla luego desde el botón de ubicación en el mapa.' }
      case 'sin-https':
        return { tono: 'warn', t: 'El navegador solo entrega la ubicación en páginas seguras. Abre el enlace publicado, que va por HTTPS, en lugar de la dirección de la red local.' }
      case 'no-disponible':
        return { tono: 'warn', t: 'Este navegador no permite usar la ubicación. Seguimos con la de ejemplo.' }
      case 'error':
        return { tono: 'warn', t: 'No pudimos leer tu ubicación. Puede ser señal débil. Seguimos con la de ejemplo.' }
      default:
        return null
    }
  })()

  const tonoCls =
    mensaje?.tono === 'ok' ? 'border-ok bg-ok-bg text-ok'
    : mensaje?.tono === 'warn' ? 'border-warn bg-warn-bg text-warn-ink'
    : 'border-brand-dark bg-soft text-brand-deep'

  return (
    <div className="flex h-full flex-col justify-between bg-ink px-6 pb-8 pt-10 text-white" role="dialog" aria-labelledby="gate-title">
      <div>
        <LogoMark className="h-11 w-10" />
        <h1 id="gate-title" className="mt-6 font-display text-3xl font-bold leading-tight">
          ¿Usamos tu ubicación?
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-white/75">
          Con tu ubicación en vivo te mostramos las torres que tienes cerca de verdad y el tiempo real desde donde
          estás, no desde un punto de ejemplo.
        </p>

        <ul className="mt-6 space-y-3 border-y border-white/10 py-4 text-sm">
          {[
            'Las torres se ordenan por lo cerca que están de ti.',
            'El tiempo en carro se calcula desde tu posición.',
            'El punto azul se mueve contigo mientras usas la app.',
          ].map((x) => (
            <li key={x} className="flex gap-2.5">
              <IconLocate className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <span className="text-white/85">{x}</span>
            </li>
          ))}
        </ul>

        <p className="mt-4 text-xs leading-relaxed text-white/50">
          Tu ubicación se usa solo dentro de tu teléfono para dibujar el mapa. Este es un mockup académico: no hay
          servidor, no se envía ni se guarda en ninguna parte.
        </p>

        {mensaje && (
          <p className={`mt-5 rounded-r-control border-l-[3px] px-3 py-2.5 text-xs leading-relaxed ${tonoCls}`} role="status">
            {mensaje.t}
          </p>
        )}
      </div>

      <div className="space-y-2 pt-6">
        <Button
          variant="brand"
          className="w-full"
          onClick={pedir}
          disabled={state === 'pidiendo'}
        >
          {state === 'pidiendo' ? 'Buscando...' : intentado ? 'Intentar de nuevo' : 'Usar mi ubicación'}
        </Button>
        <Button variant="outline-dark" className="w-full" onClick={seguirConEjemplo}>
          Seguir con la ubicación de ejemplo
        </Button>
      </div>
    </div>
  )
}
