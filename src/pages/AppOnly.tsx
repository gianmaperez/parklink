import { useEffect, useState } from 'react'
import { PhoneFrame } from '../app/PhoneFrame'
import { Logo } from '../components/Logo'

/** Rutas por hash dentro de la app: "#/torre/<id>" abre la app en esa torre. */
function useHash() {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const on = () => setHash(window.location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return hash
}

function useIsPhone() {
  const q = '(max-width: 639px)'
  const [m, setM] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return m
}

/**
 * Entrada "solo app": no trae landing ni presentación de la empresa.
 * En el celular ocupa toda la pantalla. En la computadora, el mismo mockup
 * dentro del marco de teléfono, centrado, para poder mostrarlo en clase.
 */
export function AppOnly() {
  const hash = useHash()
  const phone = useIsPhone()
  const towerId = hash.startsWith('#/torre/') ? hash.slice('#/torre/'.length) : undefined
  const key = towerId ?? 'app'

  if (phone) return <PhoneFrame key={key} variant="full" initialTowerId={towerId} />

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-6 bg-ink px-4 py-8">
      <Logo tagline />
      <PhoneFrame key={key} initialTowerId={towerId} />
      <p className="max-w-sm text-center text-xs leading-relaxed text-white/50">
        Mockup académico de ParkLink. Datos, precios y ubicaciones de ejemplo; no hay servicio real ni se cobra nada.
        <br />
        Ábrelo en tu celular para verlo a pantalla completa.
      </p>
    </div>
  )
}
