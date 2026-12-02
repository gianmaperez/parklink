import { useEffect, useRef, useState } from 'react'
import { IconMap, IconQr, IconStar, IconUser } from '../components/Icons'
import type { Zone } from '../data/towers'
import { StoreProvider } from './store'
import { LocationGate } from './LocationGate'
import type { Nav, Screen } from './types'
import { MapHome } from './screens/MapHome'
import { TowerDetail } from './screens/TowerDetail'
import { RouteScreen } from './screens/RouteScreen'
import { Navigate } from './screens/Navigate'
import { Reserve } from './screens/Reserve'
import { Confirm } from './screens/Confirm'
import { DirectEntry } from './screens/DirectEntry'
import { MembershipScreen } from './screens/Membership'
import { Bookings } from './screens/Bookings'
import { Perfil } from './screens/Perfil'

interface PhoneFrameProps {
  initialTowerId?: string
  initialDestination?: Zone
  /** full: ocupa toda la pantalla (celular). frame: dentro del marco de teléfono (escritorio). */
  variant?: 'frame' | 'full'
}

export function PhoneFrame({ initialTowerId, initialDestination, variant = 'frame' }: PhoneFrameProps) {
  return (
    <StoreProvider initialDestination={initialDestination}>
      <AppScreens initialTowerId={initialTowerId} variant={variant} />
    </StoreProvider>
  )
}

function AppScreens({ initialTowerId, variant }: { initialTowerId?: string; variant: 'frame' | 'full' }) {
  const [stack, setStack] = useState<Screen[]>(() =>
    initialTowerId ? [{ name: 'home' }, { name: 'detail', towerId: initialTowerId }] : [{ name: 'home' }],
  )
  // Al entrar preguntamos por la ubicación, antes de mostrar el mapa.
  const [preguntarUbicacion, setPreguntarUbicacion] = useState(true)
  const scrollRef = useRef<HTMLDivElement>(null)
  const screen = stack[stack.length - 1]

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [stack])

  const nav: Nav = {
    go: (s) => setStack((st) => [...st, s]),
    back: () => setStack((st) => (st.length > 1 ? st.slice(0, -1) : st)),
    home: () => setStack([{ name: 'home' }]),
    replace: (s) => setStack((st) => [...st.slice(0, -1), s]),
    tab: (t) => setStack([{ name: t }]),
  }

  const dark = screen.name === 'direct' || preguntarUbicacion
  // Pantallas que usan toda el área sin scroll (el mapa).
  const fullBleed = preguntarUbicacion || screen.name === 'home' || screen.name === 'route' || screen.name === 'navigate'
  const showTabs = screen.name !== 'direct' && screen.name !== 'navigate' && !preguntarUbicacion
  const tab =
    screen.name === 'membership' ? 'membership'
    : screen.name === 'bookings' ? 'bookings'
    : screen.name === 'perfil' ? 'perfil'
    : 'home'
  const full = variant === 'full'

  const body = (
    <div className={`relative flex flex-col overflow-hidden ${full ? 'h-[100dvh]' : 'h-[720px] max-h-[85vh] min-h-[600px] rounded-[2.2rem]'} ${full && !showTabs ? 'safe-bottom' : ''} ${dark ? 'bg-ink text-white' : 'bg-surface text-ink'}`}>
      {!full && (
        <div className={`flex h-9 shrink-0 items-center justify-between px-7 text-[12px] font-semibold ${dark || screen.name === 'navigate' ? 'bg-ink text-white' : 'text-ink'}`} aria-hidden="true">
          <span>9:41</span>
          <span className="absolute left-1/2 top-2 h-5 w-24 -translate-x-1/2 rounded-full bg-[#05080b]" />
          <span className="flex items-center gap-1">
            <svg viewBox="0 0 18 12" className="h-3 w-4" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5" width="3" height="7" rx="1" /><rect x="10" y="2" width="3" height="10" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" opacity=".35" /></svg>
            <svg viewBox="0 0 26 12" className="h-3 w-6"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor" opacity=".5" /><rect x="2" y="2" width="15" height="8" rx="2" fill="currentColor" /><rect x="23.5" y="4" width="2" height="4" rx="1" fill="currentColor" opacity=".5" /></svg>
          </span>
        </div>
      )}

      <p className={`flex shrink-0 items-center justify-center gap-1.5 text-[10.5px] font-medium ${full ? 'safe-top min-h-6' : 'h-6'} ${dark || screen.name === 'navigate' ? 'bg-ink-2 text-white/60' : 'border-b border-line bg-white text-muted'}`}>
        <span className="h-1 w-1 rounded-full bg-warn" aria-hidden="true" />
        Simulación. Datos de ejemplo
      </p>

      <div ref={scrollRef} className={`relative flex-1 ${fullBleed ? 'overflow-hidden' : 'phone-scroll overflow-y-auto overflow-x-hidden'}`}>
        <div key={preguntarUbicacion ? 'gate' : stack.length + screen.name} className={`screen-in ${fullBleed ? 'h-full' : 'min-h-full'}`}>
          {preguntarUbicacion ? (
            <LocationGate onListo={() => setPreguntarUbicacion(false)} />
          ) : (
            <>
              {screen.name === 'home' && <MapHome nav={nav} />}
              {screen.name === 'detail' && <TowerDetail key={screen.towerId} towerId={screen.towerId} nav={nav} />}
              {screen.name === 'route' && <RouteScreen key={screen.towerId} towerId={screen.towerId} nav={nav} />}
              {screen.name === 'navigate' && <Navigate key={screen.towerId} towerId={screen.towerId} nav={nav} />}
              {screen.name === 'reserve' && <Reserve towerId={screen.towerId} nav={nav} />}
              {screen.name === 'confirm' && <Confirm booking={screen.booking} nav={nav} view={screen.view} />}
              {screen.name === 'direct' && <DirectEntry towerId={screen.towerId} nav={nav} />}
              {screen.name === 'membership' && <MembershipScreen nav={nav} />}
              {screen.name === 'bookings' && <Bookings nav={nav} />}
              {screen.name === 'perfil' && <Perfil nav={nav} />}
            </>
          )}
        </div>
      </div>

      {showTabs && (
        <nav aria-label="Navegación de la app" className={`grid shrink-0 grid-cols-4 border-t border-line bg-white px-2 ${full ? 'pl-tabs-full pb-[max(0.5rem,env(safe-area-inset-bottom))]' : 'pb-4'}`}>
          <TabButton active={tab === 'home'} label="Mapa" onClick={nav.home}>
            <IconMap className="h-5 w-5" />
          </TabButton>
          <TabButton active={tab === 'bookings'} label="Reservas" onClick={() => nav.tab('bookings')}>
            <IconQr className="h-5 w-5" />
          </TabButton>
          <TabButton active={tab === 'membership'} label="Membresía" onClick={() => nav.tab('membership')}>
            <IconStar className="h-5 w-5" />
          </TabButton>
          <TabButton active={tab === 'perfil'} label="Perfil" onClick={() => nav.tab('perfil')}>
            <IconUser className="h-5 w-5" />
          </TabButton>
        </nav>
      )}
    </div>
  )

  if (full) return <div aria-label="App ParkLink" role="region">{body}</div>

  return (
    <div
      className="relative w-[360px] max-w-full rounded-[2.75rem] border border-white/15 bg-[#05080b] p-2.5 shadow-2xl shadow-black/50"
      aria-label="Mockup de la app ParkLink"
      role="region"
    >
      {body}
    </div>
  )
}

function TabButton({ active, label, onClick, children }: { active: boolean; label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`relative flex flex-col items-center gap-0.5 pb-1 pt-2.5 text-[11px] ${active ? 'font-semibold text-brand-deep' : 'font-medium text-muted hover:text-ink'}`}
    >
      <span className={`absolute inset-x-5 top-0 h-[2px] rounded-b-full ${active ? 'bg-brand-dark' : 'bg-transparent'}`} aria-hidden="true" />
      {children}
      {label}
    </button>
  )
}
