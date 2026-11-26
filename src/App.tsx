import { useEffect, useState } from 'react'
import { Landing } from './pages/Landing'
import { PhoneFrame } from './app/PhoneFrame'
import { Company } from './pages/Company'

/** Rutas simples por hash: "#/" la app, "#/sitio" la landing, "#/torre/<id>" la app abierta en una torre. */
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

export default function App() {
  const hash = useHash()
  const phone = useIsPhone()

  if (hash.startsWith('#/sitio')) {
    return (
      <Landing
        onOpenApp={(towerId) => {
          window.location.hash = towerId ? `#/torre/${towerId}` : '#/'
          window.scrollTo({ top: 0 })
        }}
        appSlot={<PhoneFrame />}
      />
    )
  }

  const towerId = hash.startsWith('#/torre/') ? hash.slice('#/torre/'.length) : undefined

  // En el celular, la app ocupa toda la pantalla, como una app instalada.
  if (phone) return <PhoneFrame key={towerId ?? 'app'} variant="full" initialTowerId={towerId} />

  // En la computadora: presentación de la empresa con la app de ejemplo en el marco de un teléfono.
  return <Company appSlot={<PhoneFrame key={towerId ?? 'app'} initialTowerId={towerId} />} />

}
